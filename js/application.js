/**
 * ============================================================================
 * REBUMI - APPLICATION LAYER (Tier 2: Three-Tier Architecture)
 * ============================================================================
 * Mengatur logika bisnis, validasi stok secara konsisten, alur operasional
 * 9 tahap (Registrasi -> Listing -> Moderasi -> Pencarian -> Permintaan ->
 * Konfirmasi -> Pembayaran Mandiri -> Serah Terima -> Ulasan), serta moderasi.
 */

const ReBumiApp = (() => {
  const COMMISSION_RATE = 0.07; // 7% rencana komisi tahap monetisasi

  // --- Utilities ---
  function formatRupiah(amount) {
    if (!amount || Number(amount) === 0) return 'Gratis';
    return 'Rp ' + Number(amount).toLocaleString('id-ID');
  }

  function calculateCommission(totalAmount) {
    const gross = Number(totalAmount) || 0;
    const commission = Math.round(gross * COMMISSION_RATE);
    return {
      gross,
      commission,
      sellerNet: gross - commission,
      pilotFee: 0 // Fase pilot: 0% komisi
    };
  }

  function formatRelativeDate(isoStr) {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return 'Baru saja';
    }
  }

  // --- Authentication & Profile ---
  function getCurrentUser() {
    return ReBumiDB.getCurrentUser();
  }

  function switchAccount(userId) {
    const ok = ReBumiDB.setCurrentUser(userId);
    if (!ok) return { ok: false, message: 'Akun tidak ditemukan.' };
    const user = ReBumiDB.getCurrentUser();
    return { ok: true, user, message: `Berhasil beralih ke akun ${user.name}.` };
  }

  function registerUser({ name, email, phone, role, location, shopName }) {
    if (!name || !email) {
      return { ok: false, message: 'Nama lengkap dan email wajib diisi.' };
    }
    const existing = ReBumiDB.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      ReBumiDB.setCurrentUser(existing.id);
      return { ok: true, user: existing, message: `Selamat datang kembali, ${existing.name}!` };
    }

    const newUser = {
      id: 'u_' + Date.now(),
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || '0812-0000-0000',
      role: role || 'keduanya',
      location: location || 'Sukolilo, Surabaya',
      shopName: shopName?.trim() || name.trim(),
      bio: 'Pengguna baru komunitas ekonomi sirkular ReBumi Surabaya.',
      rating: 5.0,
      reviewCount: 0,
      verified: false,
      isMember: false,
      avatarColor: '#2D6A4F'
    };

    ReBumiDB.addUser(newUser);
    ReBumiDB.setCurrentUser(newUser.id);
    return { ok: true, user: newUser, message: `Akun ${newUser.name} berhasil dibuat!` };
  }

  // --- Catalog & Search Engine ---
  function getApprovedListings(filters = {}) {
    let items = ReBumiDB.getListings().filter(l => l.status === 'approved');

    const { query, category, location, condition, priceType, sort } = filters;

    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter(l => {
        const seller = ReBumiDB.getUserById(l.sellerId);
        return (
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q) ||
          (seller && seller.shopName.toLowerCase().includes(q))
        );
      });
    }

    if (category && category !== 'all') {
      items = items.filter(l => l.category === category);
    }

    if (location && location !== 'all') {
      items = items.filter(l => l.location.toLowerCase().includes(location.toLowerCase()));
    }

    if (condition && condition !== 'all') {
      items = items.filter(l => l.condition === condition);
    }

    if (priceType === 'free') {
      items = items.filter(l => l.isFree || l.price === 0);
    } else if (priceType === 'paid') {
      items = items.filter(l => !l.isFree && l.price > 0);
    }

    // Sorting
    if (sort === 'price_asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'stock_desc') {
      items.sort((a, b) => b.stock - a.stock);
    } else {
      // Default: promoted first, available before out-of-stock, newest first
      items.sort((a, b) => {
        if ((b.stock > 0) !== (a.stock > 0)) return b.stock > 0 ? 1 : -1;
        if (b.isPromoted !== a.isPromoted) return b.isPromoted ? 1 : -1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    return items;
  }

  // --- Supplier Listing Management ---
  function createListing(formData) {
    const user = getCurrentUser();
    const title = (formData.title || '').trim();
    const category = formData.category;
    const stock = parseInt(formData.stock, 10);
    const unit = formData.unit || 'kg';
    const isFree = Boolean(formData.isFree);
    const price = isFree ? 0 : parseInt(formData.price, 10) || 0;
    const condition = formData.condition || 'Baik';
    const location = formData.location || user.location;
    const description = (formData.description || '').trim();
    const handoverNote = (formData.handoverNote || '').trim() || 'Serah terima mandiri sesuai kesepakatan melalui chat.';
    const image = formData.image || 'img/prod-kardus.jpg';

    if (!title || !category || !description) {
      return { ok: false, message: 'Mohon lengkapi nama bahan, kategori, dan deskripsi kondisi bahan.' };
    }
    if (isNaN(stock) || stock < 1) {
      return { ok: false, message: 'Jumlah stok minimal harus 1.' };
    }
    if (!isFree && price < 500) {
      return { ok: false, message: 'Masukkan harga yang valid atau aktifkan opsi Gratis (Donasi).' };
    }

    const newListing = {
      id: 'l_' + Date.now(),
      sellerId: user.id,
      title,
      category,
      price,
      isFree,
      stock,
      unit,
      condition,
      location,
      description,
      handoverNote,
      image,
      gallery: [image],
      status: 'pending', // Tahap 3 Alur Operasional: wajib lewat moderasi Admin
      revisionReason: '',
      isPromoted: false,
      createdAt: new Date().toISOString()
    };

    ReBumiDB.addListing(newListing);
    ReBumiDB.addNotification('u6', `Listing baru "${title}" oleh ${user.shopName} menunggu moderasi kelayakan.`);
    return {
      ok: true,
      listing: newListing,
      message: 'Penawaran berhasil dikirim! Admin ReBumi akan memeriksa kelayakan bahan sebelum tayang di katalog.'
    };
  }

  function updateListingStock(listingId, newStock) {
    const parsed = parseInt(newStock, 10);
    if (isNaN(parsed) || parsed < 0) {
      return { ok: false, message: 'Stok tidak boleh kurang dari 0.' };
    }
    const updated = ReBumiDB.updateListing(listingId, { stock: parsed });
    if (!updated) return { ok: false, message: 'Listing tidak ditemukan.' };
    return {
      ok: true,
      listing: updated,
      message: parsed === 0
        ? `Stok "${updated.title}" diperbarui menjadi 0 (Status otomatis: Habis).`
        : `Stok "${updated.title}" diperbarui menjadi ${parsed} ${updated.unit}.`
    };
  }

  function toggleListingStatus(listingId) {
    const listing = ReBumiDB.getListingById(listingId);
    if (!listing) return { ok: false, message: 'Listing tidak ditemukan.' };
    const nextStatus = listing.status === 'approved' ? 'inactive' : 'approved';
    ReBumiDB.updateListing(listingId, { status: nextStatus });
    return {
      ok: true,
      message: nextStatus === 'approved' ? 'Listing diaktifkan kembali ke katalog.' : 'Listing dinonaktifkan sementara.'
    };
  }

  function deleteListing(listingId) {
    ReBumiDB.deleteListing(listingId);
    return { ok: true, message: 'Listing berhasil dihapus dari sistem.' };
  }

  // --- Request & Stock Allocation Workflow (Steps 5 - 9) ---
  function submitRequest(listingId, quantity, note) {
    const buyer = getCurrentUser();
    const listing = ReBumiDB.getListingById(listingId);

    if (!listing || listing.status !== 'approved') {
      return { ok: false, message: 'Bahan sisa tidak tersedia saat ini.' };
    }
    if (listing.sellerId === buyer.id) {
      return { ok: false, message: 'Anda tidak dapat mengajukan permintaan pada listing milik sendiri.' };
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1) {
      return { ok: false, message: 'Jumlah permintaan minimal 1.' };
    }
    if (listing.stock <= 0) {
      return { ok: false, message: 'Maaf, stok bahan ini sudah habis.' };
    }
    if (qty > listing.stock) {
      return { ok: false, message: `Jumlah melebihi stok tersedia (${listing.stock} ${listing.unit}).` };
    }

    const req = {
      id: 'req_' + Date.now(),
      listingId: listing.id,
      buyerId: buyer.id,
      sellerId: listing.sellerId,
      quantity: qty,
      unit: listing.unit,
      unitPrice: listing.price,
      totalPrice: listing.isFree ? 0 : listing.price * qty,
      isFree: listing.isFree,
      note: (note || '').trim() || 'Halo, saya berminat memanfaatkan bahan sisa ini.',
      status: 'pending',
      paymentInfo: null,
      hasReviewed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    ReBumiDB.addRequest(req);
    ReBumiDB.addNotification(
      listing.sellerId,
      `${buyer.name} mengajukan permintaan ${qty} ${listing.unit} "${listing.title}".`
    );

    return {
      ok: true,
      request: req,
      message: 'Permintaan berhasil diajukan! Menunggu konfirmasi dari pemasok.'
    };
  }

  function sellerRespondRequest(requestId, accept) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req) return { ok: false, message: 'Data permintaan tidak ditemukan.' };
    if (req.status !== 'pending') {
      return { ok: false, message: 'Permintaan ini sudah diproses sebelumnya.' };
    }

    const listing = ReBumiDB.getListingById(req.listingId);
    if (!listing) return { ok: false, message: 'Listing terkait sudah dihapus.' };

    if (!accept) {
      ReBumiDB.updateRequest(requestId, { status: 'rejected' });
      ReBumiDB.addNotification(req.buyerId, `Permintaan "${listing.title}" ditolak oleh pemasok.`);
      return { ok: true, message: 'Permintaan ditolak. Stok tetap tersedia di katalog.' };
    }

    // Validasi stok terbaru (Mekanisme Pengelolaan Stok & Permintaan Bersamaan)
    if (req.quantity > listing.stock) {
      return {
        ok: false,
        message: `Stok terbaru tidak mencukupi (tersisa ${listing.stock} ${listing.unit}). Permintaan tidak dapat disetujui.`
      };
    }

    // Alokasikan & kunci stok
    const remainingStock = listing.stock - req.quantity;
    ReBumiDB.updateListing(listing.id, { stock: remainingStock });

    // Jika listing gratis -> lewati tahap pembayaran (Gambar 3.4.2)
    const nextStatus = req.isFree ? 'handover' : 'awaiting_payment';
    ReBumiDB.updateRequest(requestId, { status: nextStatus });

    ReBumiDB.addNotification(
      req.buyerId,
      req.isFree
        ? `Permintaan gratis "${listing.title}" diterima! Silakan atur serah terima mandiri dengan pemasok.`
        : `Permintaan "${listing.title}" diterima! Silakan lakukan pembayaran langsung ke pemasok dan laporkan bukti bayar.`
    );

    return {
      ok: true,
      message: req.isFree
        ? `Permintaan diterima! Stok diperbarui (${remainingStock} ${listing.unit}) & langsung masuk tahap Serah Terima.`
        : `Permintaan diterima! Stok dialokasikan (${remainingStock} ${listing.unit}). Menunggu pembayaran pembeli.`
    };
  }

  function reportPayment(requestId, { method, proofNote }) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req || req.status !== 'awaiting_payment') {
      return { ok: false, message: 'Status transaksi tidak memerlukan laporan pembayaran.' };
    }
    const listing = ReBumiDB.getListingById(req.listingId);
    ReBumiDB.updateRequest(requestId, {
      status: 'payment_reported',
      paymentInfo: {
        method: method || 'Transfer Bank / QRIS',
        amount: req.totalPrice,
        proofNote: (proofNote || '').trim() || 'Bukti transfer telah dikirimkan.',
        reportedAt: new Date().toISOString(),
        confirmedBySeller: false
      }
    });
    ReBumiDB.addNotification(
      req.sellerId,
      `Pembeli telah melaporkan pembayaran ${formatRupiah(req.totalPrice)} untuk "${listing?.title}". Mohon konfirmasi.`
    );
    return { ok: true, message: 'Laporan pembayaran terkirim! Menunggu konfirmasi penerimaan dana dari pemasok.' };
  }

  function confirmPaymentReceived(requestId) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req || req.status !== 'payment_reported') {
      return { ok: false, message: 'Belum ada laporan pembayaran untuk dikonfirmasi.' };
    }
    const listing = ReBumiDB.getListingById(req.listingId);
    ReBumiDB.updateRequest(requestId, {
      status: 'handover',
      paymentInfo: {
        ...(req.paymentInfo || {}),
        confirmedBySeller: true,
        confirmedAt: new Date().toISOString()
      }
    });
    ReBumiDB.addNotification(
      req.buyerId,
      `Pembayaran untuk "${listing?.title}" telah dikonfirmasi pemasok. Lanjutkan ke tahap serah terima mandiri.`
    );
    return { ok: true, message: 'Pembayaran dikonfirmasi! Transaksi lanjut ke tahap Serah Terima Mandiri.' };
  }

  function completeTransaction(requestId) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req || req.status !== 'handover') {
      return { ok: false, message: 'Transaksi belum berada pada tahap serah terima.' };
    }
    const listing = ReBumiDB.getListingById(req.listingId);
    ReBumiDB.updateRequest(requestId, { status: 'completed' });
    ReBumiDB.addNotification(
      req.sellerId,
      `Transaksi "${listing?.title}" telah ditandai selesai. Terima kasih telah mendukung ekonomi sirkular!`
    );
    return { ok: true, message: 'Transaksi selesai! Anda kini dapat memberikan ulasan untuk pemasok.' };
  }

  function cancelRequest(requestId) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req) return { ok: false, message: 'Permintaan tidak ditemukan.' };
    if (['completed', 'cancelled', 'rejected'].includes(req.status)) {
      return { ok: false, message: 'Transaksi ini sudah tidak dapat dibatalkan.' };
    }

    // Jika stok sudah dialokasikan (bukan pending), kembalikan stok ke listing!
    const wasAllocated = ['awaiting_payment', 'payment_reported', 'handover'].includes(req.status);
    if (wasAllocated) {
      const listing = ReBumiDB.getListingById(req.listingId);
      if (listing) {
        ReBumiDB.updateListing(listing.id, { stock: listing.stock + req.quantity });
      }
    }

    ReBumiDB.updateRequest(requestId, { status: 'cancelled' });
    return {
      ok: true,
      message: wasAllocated
        ? 'Permintaan dibatalkan. Stok yang sebelumnya dialokasikan otomatis dikembalikan ke katalog.'
        : 'Permintaan berhasil dibatalkan.'
    };
  }

  function submitReview(requestId, rating, comment) {
    const req = ReBumiDB.getRequestById(requestId);
    if (!req || req.status !== 'completed') {
      return { ok: false, message: 'Ulasan hanya dapat diberikan setelah transaksi selesai.' };
    }
    if (req.hasReviewed) {
      return { ok: false, message: 'Anda sudah memberikan ulasan untuk transaksi ini.' };
    }
    const buyer = getCurrentUser();
    const stars = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));

    ReBumiDB.addReview({
      id: 'rev_' + Date.now(),
      listingId: req.listingId,
      sellerId: req.sellerId,
      buyerId: buyer.id,
      buyerName: buyer.name,
      rating: stars,
      comment: (comment || '').trim() || 'Bahan sesuai deskripsi dan proses serah terima lancar.',
      createdAt: new Date().toISOString()
    });

    ReBumiDB.updateRequest(requestId, { hasReviewed: true });
    return { ok: true, message: 'Terima kasih! Ulasan Anda membantu membangun kepercayaan komunitas ReBumi.' };
  }

  // --- Admin Moderation ---
  function moderateListing(listingId, approve, reason = '') {
    const listing = ReBumiDB.getListingById(listingId);
    if (!listing) return { ok: false, message: 'Listing tidak ditemukan.' };

    if (approve) {
      ReBumiDB.updateListing(listingId, { status: 'approved', revisionReason: '' });
      ReBumiDB.addNotification(listing.sellerId, `Listing "${listing.title}" disetujui Admin dan kini tayang di katalog!`);
      return { ok: true, message: `Listing "${listing.title}" disetujui dan langsung tayang di katalog.` };
    } else {
      const cleanReason = reason.trim() || 'Mohon lengkapi foto bahan dan keterangan kondisi agar lebih jelas.';
      ReBumiDB.updateListing(listingId, { status: 'revision', revisionReason: cleanReason });
      ReBumiDB.addNotification(listing.sellerId, `Listing "${listing.title}" perlu revisi: ${cleanReason}`);
      return { ok: true, message: `Listing "${listing.title}" dikembalikan ke pemasok beserta catatan revisi.` };
    }
  }

  function getPlatformStats() {
    const listings = ReBumiDB.getListings();
    const requests = ReBumiDB.getRequests();
    const users = ReBumiDB.getUsers();

    const activeListings = listings.filter(l => l.status === 'approved').length;
    const pendingModeration = listings.filter(l => l.status === 'pending').length;
    const completedReq = requests.filter(r => r.status === 'completed');
    const savedKg = completedReq.reduce((acc, r) => acc + (r.unit === 'kg' ? r.quantity : Math.ceil(r.quantity * 0.3)), 0) + 184; // +baseline pilot Surabaya
    const totalSuppliers = users.filter(u => u.role === 'pemasok' || u.role === 'keduanya').length;

    return {
      activeListings,
      pendingModeration,
      completedTransactions: completedReq.length + 28,
      savedKg,
      totalSuppliers: totalSuppliers + 12,
      totalUsers: users.length
    };
  }

  // --- Chat Interaction ---
  function sendChat(listingId, text) {
    const clean = (text || '').trim();
    if (!clean) return null;
    const user = getCurrentUser();
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const msg = {
      senderId: user.id,
      senderName: user.name,
      text: clean,
      time: timeStr
    };
    ReBumiDB.addChatMessage(listingId, msg);

    // Simulasi balasan ramah dari mitra UMKM jika pembeli mengirim pesan
    const listing = ReBumiDB.getListingById(listingId);
    if (listing && listing.sellerId !== user.id) {
      const seller = ReBumiDB.getUserById(listing.sellerId);
      setTimeout(() => {
        ReBumiDB.addChatMessage(listingId, {
          senderId: seller.id,
          senderName: seller.shopName,
          text: `Terima kasih sudah menghubungi ${seller.shopName}! Stok saat ini masih ${listing.stock} ${listing.unit}. Bisa langsung ajukan permintaan ya, nanti kita atur jadwal ambilnya.`,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        });
        if (window.ReBumiUI && window.ReBumiUI.refreshActiveChat) {
          window.ReBumiUI.refreshActiveChat(listingId);
        }
      }, 900);
    }

    return msg;
  }

  return {
    formatRupiah,
    calculateCommission,
    formatRelativeDate,
    getCurrentUser,
    switchAccount,
    registerUser,
    getApprovedListings,
    createListing,
    updateListingStock,
    toggleListingStatus,
    deleteListing,
    submitRequest,
    sellerRespondRequest,
    reportPayment,
    confirmPaymentReceived,
    completeTransaction,
    cancelRequest,
    submitReview,
    moderateListing,
    getPlatformStats,
    sendChat
  };
})();
