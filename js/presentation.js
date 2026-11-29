/**
 * ============================================================================
 * REBUMI - PRESENTATION LAYER CONTROLLER (Tier 1: Three-Tier Architecture)
 * ============================================================================
 * Mengelola antarmuka pengguna, rendering komponen visual, interaksi formulir,
 * modal detail produk, chat penjual, serta pembaruan tampilan secara reaktif.
 */

window.ReBumiUI = (() => {
  const uiState = {
    currentView: 'home',
    catalogViewMode: 'grid',
    filters: {
      query: '',
      category: 'all',
      location: 'all',
      priceType: 'all',
      sort: 'default'
    },
    orderTab: 'buying',
    activeChatListingId: null,
    detailQty: 1,
    activeDetailId: null
  };

  // --- SVG Icon Library (Crisp, non-emoji visual icons) ---
  const ICONS = {
    scissors: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>`,
    package: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>`,
    recycle: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.55-.89 1.77 1.77 0 0 0 0-1.77l-1.43-2.48"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/></svg>`,
    coffee: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    layers: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    grid: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
    pin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="#D97706" stroke="#D97706" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    chat: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
  };

  function getInitials(name) {
    return (name || 'RB')
      .split(' ')
      .slice(0, 2)
      .map(s => s[0])
      .join('')
      .toUpperCase();
  }

  function showToast(message, isError = false) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' error' : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  // --- Navigation ---
  function navigateTo(view) {
    uiState.currentView = view;
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById('view-' + view);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-link').forEach(a => {
      a.classList.toggle('active', a.dataset.nav === view);
    });
    document.getElementById('navLinks').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    renderAll();
  }

  // --- Product Card Template ---
  function createProductCardHTML(listing) {
    const wishlist = ReBumiDB.getWishlist();
    const isWished = wishlist.includes(listing.id);
    const isSoldOut = listing.stock <= 0;

    return `
      <article class="product-card">
        <div class="product-media" data-open-detail="${listing.id}">
          <img src="${listing.image}" alt="${listing.title}" loading="lazy" onerror="this.src='img/prod-kardus.jpg'" />
          <div class="card-badges">
            ${listing.isFree ? '<span class="badge badge-free">Gratis / Donasi</span>' : ''}
            ${listing.isPromoted && !isSoldOut ? '<span class="badge badge-promoted">★ Pilihan</span>' : ''}
            ${isSoldOut ? '<span class="badge badge-soldout">Stok Habis</span>' : ''}
          </div>
          <button type="button" class="wish-btn ${isWished ? 'active' : ''}" data-wish="${listing.id}" aria-label="Simpan favorit">
            ${isWished ? ICONS.heartFill : ICONS.heart}
          </button>
        </div>

        <div class="product-body">
          <h3 class="product-title" data-open-detail="${listing.id}">${listing.title}</h3>
          <div class="product-price-row">
            <span class="product-price">${ReBumiApp.formatRupiah(listing.price)}${listing.isFree ? '' : `<small style="font-weight:500;font-size:0.76rem;color:var(--text-muted);"> /${listing.unit}</small>`}</span>
            <span class="product-stock">${isSoldOut ? 'Habis' : `Stok ${listing.stock} ${listing.unit}`}</span>
          </div>

          <div class="product-meta">
            <span class="loc-text">${ICONS.pin} ${listing.location}</span>
            <span class="badge badge-condition">• ${listing.condition}</span>
          </div>
        </div>
      </article>
    `;
  }

  // --- Render Navbar, Accounts & Notifications ---
  function renderNavbar() {
    const user = ReBumiApp.getCurrentUser();
    const stats = ReBumiApp.getPlatformStats();
    const notifs = ReBumiDB.getNotifications(user.id);
    const unreadCount = notifs.filter(n => !n.read).length;

    document.getElementById('navAvatar').textContent = getInitials(user.name);
    document.getElementById('navAvatar').style.background = user.avatarColor || '#2D6A4F';
    document.getElementById('navUserName').textContent = user.name.split(' ')[0];

    const adminBadge = document.getElementById('adminBadge');
    adminBadge.textContent = stats.pendingModeration;
    adminBadge.style.display = stats.pendingModeration > 0 ? 'inline-block' : 'none';

    const activeOrders = ReBumiDB.getRequests().filter(
      r => (r.buyerId === user.id || r.sellerId === user.id) && !['completed', 'cancelled', 'rejected'].includes(r.status)
    ).length;
    const ordersBadge = document.getElementById('ordersBadge');
    ordersBadge.textContent = activeOrders;
    ordersBadge.style.display = activeOrders > 0 ? 'inline-block' : 'none';

    // Notifications
    document.getElementById('notifDot').style.display = unreadCount > 0 ? 'block' : 'none';
    const notifList = document.getElementById('notifList');
    if (notifs.length === 0) {
      notifList.innerHTML = `<div style="padding:16px;text-align:center;font-size:0.84rem;color:var(--text-muted);">Belum ada notifikasi baru.</div>`;
    } else {
      notifList.innerHTML = notifs.slice(0, 6).map(n => `
        <div class="notif-item ${n.read ? '' : 'unread'}">
          <div>${n.text}</div>
          <span class="notif-time">${n.time}</span>
        </div>
      `).join('');
    }

    // Account Switcher
    const users = ReBumiDB.getUsers();
    const roleLabels = {
      keduanya: 'Pembeli & Pemasok',
      pemasok: 'Pemasok UMKM',
      pembeli: 'Pembeli / Pengrajin',
      admin: 'Admin Moderator'
    };
    document.getElementById('accountList').innerHTML = users.map(u => `
      <button type="button" class="account-option ${u.id === user.id ? 'current' : ''}" data-switch-user="${u.id}">
        <span class="avatar-sm" style="background:${u.avatarColor || '#2D6A4F'}">${getInitials(u.name)}</span>
        <div class="account-meta">
          <strong style="font-size:0.85rem;">${u.name}</strong>
          <small>${roleLabels[u.role] || u.role} • ${u.shopName}</small>
        </div>
      </button>
    `).join('');
  }

  // --- Render Home ---
  function renderHome() {
    const stats = ReBumiApp.getPlatformStats();
    document.getElementById('heroStats').innerHTML = `
      <div class="hero-stat">
        <strong>${stats.savedKg} kg</strong>
        <span>Material Terselamatkan</span>
      </div>
      <div class="hero-stat">
        <strong>${stats.totalSuppliers}+</strong>
        <span>UMKM & Kafe Mitra</span>
      </div>
      <div class="hero-stat">
        <strong>${stats.activeListings}</strong>
        <span>Listing Siap Olah</span>
      </div>
    `;

    const categories = ReBumiDB.getCategories();
    const approved = ReBumiApp.getApprovedListings();
    document.getElementById('homeCategoryGrid').innerHTML = categories.map(cat => {
      const count = approved.filter(l => l.category === cat.id).length;
      return `
        <button type="button" class="category-card" data-quick-cat="${cat.id}">
          <span class="category-icon">${ICONS[cat.icon] || ICONS.grid}</span>
          <strong>${cat.shortName}</strong>
          <small>${count} tersedia</small>
        </button>
      `;
    }).join('');

    document.getElementById('homeProductGrid').innerHTML = approved
      .slice(0, 8)
      .map(createProductCardHTML)
      .join('');
  }

  // --- Render Catalog ---
  function renderCatalog() {
    const categories = ReBumiDB.getCategories();
    const chipHTML = [
      `<button type="button" class="chip ${uiState.filters.category === 'all' ? 'active' : ''}" data-cat-chip="all">Semua</button>`,
      ...categories.map(c => `
        <button type="button" class="chip ${uiState.filters.category === c.id ? 'active' : ''}" data-cat-chip="${c.id}">${c.shortName}</button>
      `)
    ].join('');
    document.getElementById('catalogCategoryChips').innerHTML = chipHTML;

    const results = ReBumiApp.getApprovedListings(uiState.filters);
    document.getElementById('catalogCountText').textContent =
      `Menampilkan ${results.length} bahan sisa produktif yang siap dimanfaatkan kembali`;

    const grid = document.getElementById('catalogGrid');
    grid.classList.toggle('list-view', uiState.catalogViewMode === 'list');

    if (results.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3 style="color:var(--green-900);margin-bottom:6px;">Bahan yang dicari belum tersedia</h3>
          <p style="font-size:0.9rem;margin-bottom:16px;">Coba ubah kata kunci pencarian atau pilih kategori dan lokasi lainnya.</p>
          <button type="button" class="btn btn-soft btn-sm" id="clearFiltersBtn">Reset Semua Filter</button>
        </div>
      `;
    } else {
      grid.innerHTML = results.map(createProductCardHTML).join('');
    }
  }

  // --- Render Detail Modal ---
  function openDetailModal(listingId) {
    const listing = ReBumiDB.getListingById(listingId);
    if (!listing) return;

    uiState.activeDetailId = listingId;
    uiState.detailQty = 1;

    const seller = ReBumiDB.getUserById(listing.sellerId);
    const reviews = ReBumiDB.getReviewsByListing(listingId);
    const cat = ReBumiDB.getCategories().find(c => c.id === listing.category);
    const isSoldOut = listing.stock <= 0;
    const currentUser = ReBumiApp.getCurrentUser();
    const isOwn = currentUser.id === listing.sellerId;

    const renderCalcHTML = (qty) => {
      const total = listing.isFree ? 0 : listing.price * qty;
      const calc = ReBumiApp.calculateCommission(total);
      if (listing.isFree) {
        return `<div class="commission-box"><strong>Donasi Gratis (Rp 0)</strong> — Bebas biaya komisi. Anda cukup mengatur pengambilan mandiri bersama pemasok.</div>`;
      }
      return `
        <div class="commission-box">
          <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px;">
            <span>Estimasi Total (${qty} ${listing.unit})</span>
            <span>${ReBumiApp.formatRupiah(calc.gross)}</span>
          </div>
          <small style="color:var(--text-muted);display:block;">
            Fase Pilot: Pembayaran langsung ke pemasok (Biaya layanan Rp 0). Rencana fase monetisasi: komisi 7% (${ReBumiApp.formatRupiah(calc.commission)}).
          </small>
        </div>
      `;
    };

    const modalEl = document.getElementById('detailModalContent');
    modalEl.innerHTML = `
      <div class="detail-grid">
        <div>
          <img id="detailMainImg" class="detail-main-img" src="${listing.image}" alt="${listing.title}" onerror="this.src='img/prod-kardus.jpg'" />
          ${(listing.gallery && listing.gallery.length > 1) ? `
            <div class="detail-thumbs">
              ${listing.gallery.map((src, idx) => `
                <img src="${src}" class="${idx === 0 ? 'active' : ''}" data-thumb-src="${src}" alt="Foto ${idx + 1}" onerror="this.src='img/prod-kardus.jpg'" />
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <span class="badge badge-condition">${cat ? cat.name : listing.category}</span>
            <span class="badge badge-condition">Kondisi: ${listing.condition}</span>
            <span class="badge" style="background:var(--bg-cream);color:var(--text-muted);">${ICONS.pin} ${listing.location}</span>
          </div>

          <h2 style="font-size:1.55rem;color:var(--green-900);line-height:1.25;margin-bottom:8px;">${listing.title}</h2>
          <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:6px;">
            <strong style="font-size:1.5rem;color:var(--green-800);">${ReBumiApp.formatRupiah(listing.price)}</strong>
            ${listing.isFree ? '' : `<span style="font-size:0.88rem;color:var(--text-muted);">per ${listing.unit}</span>`}
          </div>
          <p style="font-size:0.88rem;font-weight:600;color:${isSoldOut ? 'var(--red-600)' : 'var(--green-700)'};">
            ${isSoldOut ? 'Stok saat ini habis' : `Tersedia ${listing.stock} ${listing.unit} siap diambil`}
          </p>

          <div class="seller-box">
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="avatar-sm" style="width:42px;height:42px;font-size:0.9rem;background:${seller?.avatarColor || '#2D6A4F'}">
                ${getInitials(seller?.shopName || 'UM')}
              </span>
              <div>
                <strong style="display:block;font-size:0.94rem;color:var(--green-900);">${seller?.shopName || 'Mitra ReBumi'}</strong>
                <div style="display:flex;align-items:center;gap:5px;font-size:0.8rem;color:var(--text-muted);">
                  ${ICONS.star} <strong>${seller?.rating || '4.8'}</strong> (${seller?.reviewCount || 0} ulasan)
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-open-chat="${listing.id}">
              ${ICONS.chat} Chat Penjual
            </button>
          </div>

          <div style="margin-bottom:14px;">
            <h4 style="font-size:0.9rem;color:var(--green-900);margin-bottom:4px;">Deskripsi Bahan</h4>
            <p style="font-size:0.88rem;color:var(--text-muted);">${listing.description}</p>
          </div>

          <div style="margin-bottom:16px;">
            <h4 style="font-size:0.9rem;color:var(--green-900);margin-bottom:4px;">Catatan Serah Terima Mandiri</h4>
            <p style="font-size:0.85rem;color:var(--text-muted);">${listing.handoverNote}</p>
          </div>

          ${!isOwn ? `
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
              <div class="qty-stepper">
                <button type="button" id="qtyMinusBtn">−</button>
                <span id="qtyValue">1</span>
                <button type="button" id="qtyPlusBtn">+</button>
              </div>
              <input type="text" id="reqNoteInput" class="form-control" style="flex:1;min-width:180px;" placeholder="Catatan untuk pemasok (opsional)..." />
            </div>

            <div id="detailCalcBox">${renderCalcHTML(1)}</div>

            <div style="display:flex;gap:10px;margin-top:12px;">
              <button type="button" class="btn btn-primary" style="flex:1;" id="submitRequestBtn" ${isSoldOut ? 'disabled' : ''}>
                ${isSoldOut ? 'Stok Habis' : (listing.isFree ? 'Ajukan Permintaan Gratis' : 'Ajukan Permintaan Bahan')}
              </button>
              <button type="button" class="btn btn-secondary" data-open-chat="${listing.id}">
                Chat
              </button>
            </div>
          ` : `
            <div class="commission-box">Ini adalah listing milik Anda sendiri. Anda dapat memperbarui stok melalui menu <strong>Pesanan → Kelola Listing Saya</strong>.</div>
          `}
        </div>
      </div>

      <div class="review-list">
        <h3 style="font-size:1.05rem;color:var(--green-900);">Ulasan Pembeli (${reviews.length})</h3>
        ${reviews.length === 0
          ? `<p style="font-size:0.86rem;color:var(--text-muted);">Belum ada ulasan untuk bahan ini. Jadilah yang pertama setelah transaksi selesai!</p>`
          : reviews.map(r => `
            <div class="review-item">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <strong>${r.buyerName}</strong>
                <span style="color:var(--amber-600);font-weight:700;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
              </div>
              <p style="color:var(--text-muted);">${r.comment}</p>
              <small style="color:var(--text-light);display:block;margin-top:4px;">${ReBumiApp.formatRelativeDate(r.createdAt)}</small>
            </div>
          `).join('')
        }
      </div>
    `;

    // Quantity buttons inside modal
    const minusBtn = document.getElementById('qtyMinusBtn');
    const plusBtn = document.getElementById('qtyPlusBtn');
    const qtyVal = document.getElementById('qtyValue');
    const calcBox = document.getElementById('detailCalcBox');

    if (minusBtn && plusBtn) {
      minusBtn.onclick = () => {
        if (uiState.detailQty > 1) {
          uiState.detailQty--;
          qtyVal.textContent = uiState.detailQty;
          calcBox.innerHTML = renderCalcHTML(uiState.detailQty);
        }
      };
      plusBtn.onclick = () => {
        if (uiState.detailQty < listing.stock) {
          uiState.detailQty++;
          qtyVal.textContent = uiState.detailQty;
          calcBox.innerHTML = renderCalcHTML(uiState.detailQty);
        } else {
          showToast(`Maksimal stok tersedia adalah ${listing.stock} ${listing.unit}.`, true);
        }
      };
    }

    const submitBtn = document.getElementById('submitRequestBtn');
    if (submitBtn) {
      submitBtn.onclick = () => {
        const note = document.getElementById('reqNoteInput').value;
        const res = ReBumiApp.submitRequest(listing.id, uiState.detailQty, note);
        showToast(res.message, !res.ok);
        if (res.ok) {
          closeModal('detailModal');
          uiState.orderTab = 'buying';
          navigateTo('orders');
        }
      };
    }

    document.getElementById('detailModal').classList.add('open');
  }

  // --- Render Orders & Supplier Listings ---
  function renderStepperHTML(req) {
    const steps = req.isFree
      ? [
          { key: 'pending', label: '1. Diajukan' },
          { key: 'handover', label: '2. Diterima & Serah Terima' },
          { key: 'completed', label: '3. Selesai & Ulasan' }
        ]
      : [
          { key: 'pending', label: '1. Diajukan' },
          { key: 'awaiting_payment', label: '2. Diterima & Bayar' },
          { key: 'payment_reported', label: '3. Konfirmasi Dana' },
          { key: 'handover', label: '4. Serah Terima' },
          { key: 'completed', label: '5. Selesai' }
        ];

    if (req.status === 'rejected') {
      return `<div class="stepper"><span class="badge badge-danger">Permintaan Ditolak Pemasok</span></div>`;
    }
    if (req.status === 'cancelled') {
      return `<div class="stepper"><span class="badge badge-danger">Dibatalkan (Stok Dikembalikan)</span></div>`;
    }

    const activeIdx = steps.findIndex(s => s.key === req.status);
    return `
      <div class="stepper">
        ${steps.map((s, idx) => {
          const cls = idx < activeIdx ? 'done' : (idx === activeIdx ? 'current' : '');
          return `<span class="step-pill ${cls}">${s.label}</span>`;
        }).join('<span style="color:var(--text-light);">→</span>')}
      </div>
    `;
  }

  function renderOrders() {
    const user = ReBumiApp.getCurrentUser();
    const container = document.getElementById('ordersContent');

    document.querySelectorAll('[data-order-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.orderTab === uiState.orderTab);
    });

    if (uiState.orderTab === 'buying') {
      const list = ReBumiDB.getRequests().filter(r => r.buyerId === user.id);
      if (list.length === 0) {
        container.innerHTML = `<div class="empty-state">Belum ada permintaan bahan yang Anda ajukan. <br/><br/><button class="btn btn-primary btn-sm" data-nav="catalog">Cari Bahan di Katalog</button></div>`;
        return;
      }
      container.innerHTML = `<div class="order-list">${list.map(req => {
        const listing = ReBumiDB.getListingById(req.listingId);
        const seller = ReBumiDB.getUserById(req.sellerId);
        return `
          <div class="order-card">
            <div class="order-top">
              <div class="order-product">
                <img class="order-thumb" src="${listing?.image || 'img/prod-kardus.jpg'}" alt="${listing?.title || ''}" onerror="this.src='img/prod-kardus.jpg'" />
                <div>
                  <strong style="font-size:1rem;color:var(--green-900);">${listing?.title || 'Bahan Sisa'}</strong>
                  <div style="font-size:0.84rem;color:var(--text-muted);">
                    ${req.quantity} ${req.unit} • Total: <strong>${ReBumiApp.formatRupiah(req.totalPrice)}</strong> • Pemasok: ${seller?.shopName}
                  </div>
                  <small style="color:var(--text-light);">Catatan: "${req.note}"</small>
                </div>
              </div>
              <button type="button" class="btn btn-soft btn-sm" data-open-chat="${req.listingId}">${ICONS.chat} Chat Pemasok</button>
            </div>

            ${renderStepperHTML(req)}

            <div class="order-actions">
              <small style="color:var(--text-muted);">Diperbarui ${ReBumiApp.formatRelativeDate(req.updatedAt)}</small>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${req.status === 'awaiting_payment' ? `<button class="btn btn-primary btn-sm" data-open-payment="${req.id}">Laporkan Pembayaran</button>` : ''}
                ${req.status === 'handover' ? `<button class="btn btn-primary btn-sm" data-complete-req="${req.id}">Tandai Serah Terima Selesai</button>` : ''}
                ${req.status === 'completed' && !req.hasReviewed ? `<button class="btn btn-primary btn-sm" data-open-review="${req.id}">★ Beri Ulasan</button>` : ''}
                ${req.status === 'completed' && req.hasReviewed ? `<span class="badge badge-condition">✓ Ulasan Terkirim</span>` : ''}
                ${['pending', 'awaiting_payment', 'payment_reported'].includes(req.status) ? `<button class="btn btn-danger-soft btn-sm" data-cancel-req="${req.id}">Batalkan</button>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('')}</div>`;
    } else if (uiState.orderTab === 'selling') {
      const list = ReBumiDB.getRequests().filter(r => r.sellerId === user.id);
      if (list.length === 0) {
        container.innerHTML = `<div class="empty-state">Belum ada permintaan masuk untuk akun <strong>${user.shopName}</strong>. Coba beralih ke akun <em>Sari Wulandari (Toko Hijau Konveksi)</em> di pojok kanan atas untuk melihat simulasi pemasok UMKM!</div>`;
        return;
      }
      container.innerHTML = `<div class="order-list">${list.map(req => {
        const listing = ReBumiDB.getListingById(req.listingId);
        const buyer = ReBumiDB.getUserById(req.buyerId);
        return `
          <div class="order-card">
            <div class="order-top">
              <div class="order-product">
                <img class="order-thumb" src="${listing?.image || 'img/prod-kardus.jpg'}" alt="" onerror="this.src='img/prod-kardus.jpg'" />
                <div>
                  <strong style="font-size:1rem;color:var(--green-900);">${listing?.title}</strong>
                  <div style="font-size:0.84rem;color:var(--text-muted);">
                    Pembeli: <strong>${buyer?.name}</strong> • Diminta: <strong>${req.quantity} ${req.unit}</strong> (${ReBumiApp.formatRupiah(req.totalPrice)})
                  </div>
                  <small style="color:var(--text-light);">Catatan pembeli: "${req.note}"</small>
                  ${req.paymentInfo ? `<div style="margin-top:4px;font-size:0.8rem;color:var(--green-800);font-weight:600;">Bukti Bayar: ${req.paymentInfo.method} — ${req.paymentInfo.proofNote}</div>` : ''}
                </div>
              </div>
            </div>

            ${renderStepperHTML(req)}

            <div class="order-actions">
              <small style="color:var(--text-muted);">Stok listing saat ini: <strong>${listing?.stock ?? 0} ${listing?.unit || ''}</strong></small>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${req.status === 'pending' ? `
                  <button class="btn btn-primary btn-sm" data-accept-req="${req.id}">Terima & Kunci Stok</button>
                  <button class="btn btn-danger-soft btn-sm" data-reject-req="${req.id}">Tolak</button>
                ` : ''}
                ${req.status === 'payment_reported' ? `
                  <button class="btn btn-primary btn-sm" data-confirm-pay="${req.id}">Konfirmasi Dana Diterima</button>
                ` : ''}
                ${req.status === 'handover' ? `
                  <button class="btn btn-primary btn-sm" data-complete-req="${req.id}">Tandai Serah Terima Selesai</button>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('')}</div>`;
    } else {
      // Tab: Kelola Listing & Stok Saya
      const myListings = ReBumiDB.getListings().filter(l => l.sellerId === user.id);
      if (myListings.length === 0) {
        container.innerHTML = `<div class="empty-state">Anda belum memiliki listing bahan sisa.<br/><br/><button class="btn btn-primary btn-sm" data-nav="sell">+ Buat Listing Pertama</button></div>`;
        return;
      }

      const statusLabels = {
        approved: `<span class="badge badge-condition">Tayang di Katalog</span>`,
        pending: `<span class="badge badge-pending">Menunggu Moderasi Admin</span>`,
        revision: `<span class="badge badge-danger">Perlu Revisi</span>`,
        inactive: `<span class="badge" style="background:var(--bg-cream-2);color:var(--text-muted);">Nonaktif</span>`
      };

      container.innerHTML = `<div class="order-list">${myListings.map(l => `
        <div class="order-card">
          <div class="order-top">
            <div class="order-product">
              <img class="order-thumb" src="${l.image}" alt="${l.title}" onerror="this.src='img/prod-kardus.jpg'" />
              <div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                  <strong style="font-size:1rem;color:var(--green-900);">${l.title}</strong>
                  ${statusLabels[l.status] || ''}
                </div>
                <div style="font-size:0.84rem;color:var(--text-muted);">
                  ${ReBumiApp.formatRupiah(l.price)} • Lokasi: ${l.location} • Kondisi: ${l.condition}
                </div>
                ${l.status === 'revision' ? `<small style="color:var(--red-600);font-weight:600;">Alasan revisi: ${l.revisionReason}</small>` : ''}
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <label style="font-size:0.8rem;font-weight:600;color:var(--text-muted);">Stok (${l.unit}):</label>
              <input type="number" min="0" value="${l.stock}" class="form-control" style="width:76px;padding:7px 10px;" id="stockInput_${l.id}" />
              <button class="btn btn-soft btn-sm" data-save-stock="${l.id}">Simpan Stok</button>
              ${(l.status === 'approved' || l.status === 'inactive') ? `<button class="btn btn-secondary btn-sm" data-toggle-listing="${l.id}">${l.status === 'approved' ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}
              <button class="btn btn-danger-soft btn-sm" data-delete-listing="${l.id}">Hapus</button>
            </div>
          </div>
        </div>
      `).join('')}</div>`;
    }
  }

  // --- Render Admin Moderation Panel ---
  function renderAdmin() {
    const stats = ReBumiApp.getPlatformStats();
    document.getElementById('adminStatsGrid').innerHTML = `
      <div class="stat-card">
        <small>Menunggu Moderasi</small>
        <strong style="color:var(--amber-600);">${stats.pendingModeration}</strong>
      </div>
      <div class="stat-card">
        <small>Listing Aktif di Katalog</small>
        <strong>${stats.activeListings}</strong>
      </div>
      <div class="stat-card">
        <small>Material Terselamatkan</small>
        <strong>${stats.savedKg} kg</strong>
      </div>
      <div class="stat-card">
        <small>Transaksi Selesai</small>
        <strong>${stats.completedTransactions}</strong>
      </div>
    `;

    const pending = ReBumiDB.getListings().filter(l => l.status === 'pending');
    const container = document.getElementById('adminPendingList');

    if (pending.length === 0) {
      container.innerHTML = `<div class="empty-state">Semua listing sudah dimoderasi! Coba unggah bahan baru di halaman <strong>Jual Bahan</strong> untuk menguji alur moderasi.</div>`;
      return;
    }

    container.innerHTML = pending.map(l => {
      const seller = ReBumiDB.getUserById(l.sellerId);
      return `
        <div class="order-card">
          <div class="order-top">
            <div class="order-product">
              <img class="order-thumb" src="${l.image}" alt="${l.title}" onerror="this.src='img/prod-kardus.jpg'" />
              <div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <strong style="font-size:1rem;color:var(--green-900);">${l.title}</strong>
                  <span class="badge badge-pending">Perlu Cek Kelayakan</span>
                </div>
                <div style="font-size:0.84rem;color:var(--text-muted);margin:3px 0;">
                  Pemasok: <strong>${seller?.shopName}</strong> • ${l.stock} ${l.unit} • ${ReBumiApp.formatRupiah(l.price)} • ${l.location}
                </div>
                <p style="font-size:0.84rem;color:var(--text-main);max-width:640px;">${l.description}</p>
              </div>
            </div>
          </div>

          <div class="order-actions">
            <input type="text" class="form-control" style="max-width:340px;padding:8px 12px;font-size:0.84rem;" id="revReason_${l.id}" placeholder="Catatan revisi (jika dikembalikan)..." />
            <div style="display:flex;gap:8px;">
              <button class="btn btn-primary btn-sm" data-admin-approve="${l.id}">✓ Setujui & Tayangkan</button>
              <button class="btn btn-danger-soft btn-sm" data-admin-reject="${l.id}">Kembalikan (Revisi)</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Chat Drawer ---
  function openChat(listingId) {
    const listing = ReBumiDB.getListingById(listingId);
    if (!listing) return;
    const seller = ReBumiDB.getUserById(listing.sellerId);
    uiState.activeChatListingId = listingId;

    document.getElementById('chatSellerName').textContent = seller?.shopName || 'Mitra ReBumi';
    document.getElementById('chatListingTitle').textContent = listing.title;
    refreshActiveChat(listingId);
    document.getElementById('chatDrawer').classList.add('open');
    document.getElementById('chatInput').focus();
  }

  function refreshActiveChat(listingId) {
    if (uiState.activeChatListingId !== listingId) return;
    const currentUser = ReBumiApp.getCurrentUser();
    const messages = ReBumiDB.getChats(listingId);
    const box = document.getElementById('chatMessages');

    if (messages.length === 0) {
      box.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.82rem;margin:auto;">Mulai percakapan untuk menanyakan kondisi bahan atau menyepakati waktu pengambilan mandiri.</div>`;
    } else {
      box.innerHTML = messages.map(m => `
        <div class="chat-bubble ${m.senderId === currentUser.id ? 'me' : 'them'}">
          <div>${m.text}</div>
          <small>${m.senderName} • ${m.time}</small>
        </div>
      `).join('');
      box.scrollTop = box.scrollHeight;
    }
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  // --- Populate Static Select Options ---
  function populateSelects() {
    const cats = ReBumiDB.getCategories();
    const locs = ReBumiDB.getLocations();

    document.getElementById('sellCategory').innerHTML = cats
      .map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const locOptions = locs.map(l => `<option value="${l}">${l}</option>`).join('');
    document.getElementById('sellLocation').innerHTML = locOptions;
    document.getElementById('authLocation').innerHTML = locOptions;
    document.getElementById('filterLocation').innerHTML =
      `<option value="all">Semua Lokasi</option>` + locOptions;
  }

  function renderAll() {
    renderNavbar();
    renderHome();
    renderCatalog();
    renderOrders();
    renderAdmin();
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Global click delegation
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-nav], [data-quick-cat], [data-cat-chip], [data-open-detail], [data-wish], [data-open-chat], [data-close-modal], [data-switch-user], [data-order-tab], [data-accept-req], [data-reject-req], [data-open-payment], [data-confirm-pay], [data-complete-req], [data-cancel-req], [data-open-review], [data-save-stock], [data-toggle-listing], [data-delete-listing], [data-admin-approve], [data-admin-reject], [data-thumb-src], .sample-thumb, #clearFiltersBtn');

      // Close dropdowns when clicking outside
      if (!e.target.closest('.dropdown-wrap')) {
        document.querySelectorAll('.dropdown-menu').forEach(d => d.classList.remove('open'));
      }

      if (!target) return;

      if (target.dataset.nav) {
        e.preventDefault();
        navigateTo(target.dataset.nav);
      } else if (target.dataset.quickCat) {
        e.preventDefault();
        uiState.filters.category = target.dataset.quickCat;
        navigateTo('catalog');
      } else if (target.dataset.catChip) {
        uiState.filters.category = target.dataset.catChip;
        renderCatalog();
      } else if (target.dataset.wish) {
        e.stopPropagation();
        const added = ReBumiDB.toggleWishlist(target.dataset.wish);
        showToast(added ? 'Disimpan ke daftar favorit.' : 'Dihapus dari daftar favorit.');
        renderHome();
        renderCatalog();
      } else if (target.dataset.openDetail) {
        openDetailModal(target.dataset.openDetail);
      } else if (target.dataset.openChat) {
        e.stopPropagation();
        openChat(target.dataset.openChat);
      } else if (target.dataset.closeModal) {
        closeModal(target.dataset.closeModal);
      } else if (target.dataset.switchUser) {
        const res = ReBumiApp.switchAccount(target.dataset.switchUser);
        document.getElementById('accountDropdown').classList.remove('open');
        showToast(res.message);
        renderAll();
      } else if (target.dataset.orderTab) {
        uiState.orderTab = target.dataset.orderTab;
        renderOrders();
      } else if (target.dataset.acceptReq) {
        const res = ReBumiApp.sellerRespondRequest(target.dataset.acceptReq, true);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.rejectReq) {
        const res = ReBumiApp.sellerRespondRequest(target.dataset.rejectReq, false);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.openPayment) {
        const req = ReBumiDB.getRequestById(target.dataset.openPayment);
        document.getElementById('payReqId').value = req.id;
        document.getElementById('paymentModalDesc').textContent =
          `Total yang dibayarkan langsung ke pemasok: ${ReBumiApp.formatRupiah(req.totalPrice)}. Setelah laporan dikirim, pemasok akan mengonfirmasi penerimaan dana.`;
        document.getElementById('paymentModal').classList.add('open');
      } else if (target.dataset.confirmPay) {
        const res = ReBumiApp.confirmPaymentReceived(target.dataset.confirmPay);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.completeReq) {
        const res = ReBumiApp.completeTransaction(target.dataset.completeReq);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.cancelReq) {
        const res = ReBumiApp.cancelRequest(target.dataset.cancelReq);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.openReview) {
        document.getElementById('revReqId').value = target.dataset.openReview;
        document.getElementById('reviewModal').classList.add('open');
      } else if (target.dataset.saveStock) {
        const id = target.dataset.saveStock;
        const val = document.getElementById('stockInput_' + id).value;
        const res = ReBumiApp.updateListingStock(id, val);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.toggleListing) {
        const res = ReBumiApp.toggleListingStatus(target.dataset.toggleListing);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.deleteListing) {
        const res = ReBumiApp.deleteListing(target.dataset.deleteListing);
        showToast(res.message);
        renderAll();
      } else if (target.dataset.adminApprove) {
        const res = ReBumiApp.moderateListing(target.dataset.adminApprove, true);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.adminReject) {
        const id = target.dataset.adminReject;
        const reason = document.getElementById('revReason_' + id)?.value || '';
        const res = ReBumiApp.moderateListing(id, false, reason);
        showToast(res.message, !res.ok);
        renderAll();
      } else if (target.dataset.thumbSrc) {
        document.getElementById('detailMainImg').src = target.dataset.thumbSrc;
        document.querySelectorAll('.detail-thumbs img').forEach(img => img.classList.remove('active'));
        target.classList.add('active');
      } else if (target.classList.contains('sample-thumb')) {
        const imgUrl = target.dataset.img;
        document.getElementById('sellImagePreview').src = imgUrl;
        document.getElementById('sellImageUrl').value = imgUrl;
        document.querySelectorAll('.sample-thumb').forEach(b => b.classList.remove('active'));
        target.classList.add('active');
      } else if (target.id === 'clearFiltersBtn') {
        uiState.filters = { query: '', category: 'all', location: 'all', priceType: 'all', sort: 'default' };
        document.getElementById('catalogSearch').value = '';
        document.getElementById('filterLocation').value = 'all';
        document.getElementById('filterPriceType').value = 'all';
        document.getElementById('filterSort').value = 'default';
        renderCatalog();
      }
    });

    // Navbar dropdowns
    document.getElementById('accountBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('notifDropdown').classList.remove('open');
      document.getElementById('accountDropdown').classList.toggle('open');
    });

    document.getElementById('notifBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('accountDropdown').classList.remove('open');
      document.getElementById('notifDropdown').classList.toggle('open');
    });

    document.getElementById('markReadBtn').addEventListener('click', () => {
      ReBumiDB.markNotificationsRead(ReBumiApp.getCurrentUser().id);
      renderNavbar();
    });

    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('navLinks').classList.toggle('open');
    });

    document.getElementById('openAuthModalBtn').addEventListener('click', () => {
      document.getElementById('accountDropdown').classList.remove('open');
      document.getElementById('authModal').classList.add('open');
    });

    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      ReBumiDB.reset();
      showToast('Data demo ReBumi telah dikembalikan ke kondisi awal.');
      renderAll();
    });

    // Hero Search
    document.getElementById('heroSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('heroSearchInput').value;
      uiState.filters.query = q;
      document.getElementById('catalogSearch').value = q;
      navigateTo('catalog');
    });

    // Catalog Filters
    document.getElementById('catalogSearch').addEventListener('input', (e) => {
      uiState.filters.query = e.target.value;
      renderCatalog();
    });
    document.getElementById('filterLocation').addEventListener('change', (e) => {
      uiState.filters.location = e.target.value;
      renderCatalog();
    });
    document.getElementById('filterPriceType').addEventListener('change', (e) => {
      uiState.filters.priceType = e.target.value;
      renderCatalog();
    });
    document.getElementById('filterSort').addEventListener('change', (e) => {
      uiState.filters.sort = e.target.value;
      renderCatalog();
    });

    document.getElementById('gridViewBtn').addEventListener('click', () => {
      uiState.catalogViewMode = 'grid';
      document.getElementById('gridViewBtn').classList.add('active');
      document.getElementById('listViewBtn').classList.remove('active');
      renderCatalog();
    });
    document.getElementById('listViewBtn').addEventListener('click', () => {
      uiState.catalogViewMode = 'list';
      document.getElementById('listViewBtn').classList.add('active');
      document.getElementById('gridViewBtn').classList.remove('active');
      renderCatalog();
    });

    // Sell Form Photo Upload
    const dropzone = document.getElementById('uploadDropzone');
    const fileInput = document.getElementById('sellImageFile');
    dropzone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        document.getElementById('sellImagePreview').src = ev.target.result;
        document.getElementById('sellImageUrl').value = ev.target.result;
        document.querySelectorAll('.sample-thumb').forEach(b => b.classList.remove('active'));
      };
      reader.readAsDataURL(file);
    });

    // Free / Paid toggle
    document.getElementById('sellIsFree').addEventListener('change', (e) => {
      const priceInput = document.getElementById('sellPrice');
      if (e.target.checked) {
        priceInput.value = 0;
        priceInput.disabled = true;
      } else {
        priceInput.disabled = false;
        if (Number(priceInput.value) === 0) priceInput.value = 15000;
      }
    });

    // Sell Form Submit
    document.getElementById('sellForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = ReBumiApp.createListing({
        category: document.getElementById('sellCategory').value,
        title: document.getElementById('sellTitle').value,
        description: document.getElementById('sellDesc').value,
        stock: document.getElementById('sellStock').value,
        unit: document.getElementById('sellUnit').value,
        isFree: document.getElementById('sellIsFree').checked,
        price: document.getElementById('sellPrice').value,
        condition: document.getElementById('sellCondition').value,
        location: document.getElementById('sellLocation').value,
        handoverNote: document.getElementById('sellHandover').value,
        image: document.getElementById('sellImageUrl').value
      });

      showToast(res.message, !res.ok);
      if (res.ok) {
        e.target.reset();
        document.getElementById('sellPrice').disabled = false;
        document.getElementById('sellImagePreview').src = 'img/prod-kardus.jpg';
        document.getElementById('sellImageUrl').value = 'img/prod-kardus.jpg';
        uiState.orderTab = 'mylistings';
        navigateTo('orders');
      }
    });

    // Auth Form
    document.getElementById('authForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = ReBumiApp.registerUser({
        name: document.getElementById('authName').value,
        email: document.getElementById('authEmail').value,
        shopName: document.getElementById('authShop').value,
        role: document.getElementById('authRole').value,
        location: document.getElementById('authLocation').value
      });
      showToast(res.message, !res.ok);
      if (res.ok) {
        closeModal('authModal');
        e.target.reset();
        renderAll();
      }
    });

    // Payment Report Form
    document.getElementById('paymentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = ReBumiApp.reportPayment(document.getElementById('payReqId').value, {
        method: document.getElementById('payMethod').value,
        proofNote: document.getElementById('payProofNote').value
      });
      showToast(res.message, !res.ok);
      if (res.ok) {
        closeModal('paymentModal');
        e.target.reset();
        renderAll();
      }
    });

    // Review Form
    document.getElementById('reviewForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = ReBumiApp.submitReview(
        document.getElementById('revReqId').value,
        document.getElementById('revRating').value,
        document.getElementById('revComment').value
      );
      showToast(res.message, !res.ok);
      if (res.ok) {
        closeModal('reviewModal');
        e.target.reset();
        renderAll();
      }
    });

    // Chat Form
    document.getElementById('chatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('chatInput');
      if (!uiState.activeChatListingId || !input.value.trim()) return;
      ReBumiApp.sendChat(uiState.activeChatListingId, input.value);
      input.value = '';
      refreshActiveChat(uiState.activeChatListingId);
    });

    document.getElementById('closeChatBtn').addEventListener('click', () => {
      document.getElementById('chatDrawer').classList.remove('open');
      uiState.activeChatListingId = null;
    });

    // Close modals on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });
  }

  // --- Bootstrap ---
  function init() {
    populateSelects();
    bindEvents();
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    navigateTo,
    openDetailModal,
    openChat,
    refreshActiveChat,
    renderAll
  };
})();
