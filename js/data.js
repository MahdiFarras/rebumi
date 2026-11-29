/**
 * ============================================================================
 * REBUMI - DATA LAYER (Tier 3: Three-Tier Architecture)
 * ============================================================================
 * Bertanggung jawab atas penyimpanan, pengambilan, dan persistensi data
 * menggunakan localStorage browser sebagai simulasi basis data relasional
 * (Supabase/PostgreSQL pada tahap produksi).
 */

const ReBumiDB = (() => {
  const STORAGE_KEY = 'rebumi_marketplace_db_v1';

  const DEFAULT_CATEGORIES = [
    { id: 'kain', name: 'Kain Perca', shortName: 'Kain', icon: 'scissors', description: 'Sisa konveksi katun, batik, denim' },
    { id: 'kardus', name: 'Kardus & Karton', shortName: 'Kardus', icon: 'package', description: 'Kardus bersih, kertas kraft, karton' },
    { id: 'plastik', name: 'Botol Plastik', shortName: 'Plastik', icon: 'recycle', description: 'Botol PET bersih, wadah plastik layak' },
    { id: 'ampas-kopi', name: 'Ampas Kopi', shortName: 'Ampas Kopi', icon: 'coffee', description: 'Ampas kopi kering untuk scrub & kompos' },
    { id: 'kayu', name: 'Potongan Kayu', shortName: 'Kayu', icon: 'layers', description: 'Sisa kayu pinus, palet, bengkel furnitur' },
    { id: 'lainnya', name: 'Lainnya', shortName: 'Lainnya', icon: 'grid', description: 'Botol kaca, toples, bahan kreatif lain' }
  ];

  const LOCATIONS = [
    'Sukolilo, Surabaya',
    'Rungkut, Surabaya',
    'Gubeng, Surabaya',
    'Mulyorejo, Surabaya',
    'Wonokromo, Surabaya',
    'Darmo, Surabaya',
    'Tandes, Surabaya',
    'Sidoarjo'
  ];

  const SEED_DATA = {
    currentUserId: 'u1',
    users: [
      {
        id: 'u1',
        name: 'Raka Pratama',
        email: 'raka@rebumi.id',
        phone: '0812-3456-7890',
        role: 'keduanya', // pemasok | pembeli | keduanya | admin
        location: 'Sukolilo, Surabaya',
        shopName: 'Studio Kriya Raka',
        bio: 'Mahasiswa & pengrajin totebag patchwork di sekitar ITS Surabaya.',
        rating: 4.9,
        reviewCount: 7,
        verified: true,
        isMember: false,
        avatarColor: '#2D6A4F'
      },
      {
        id: 'u2',
        name: 'Sari Wulandari',
        email: 'tokohijau@rebumi.id',
        phone: '0813-5521-4402',
        role: 'pemasok',
        location: 'Rungkut, Surabaya',
        shopName: 'Toko Hijau Konveksi',
        bio: 'UMKM jahit pakaian harian. Rutin menyalurkan kain perca bersih setiap pekan.',
        rating: 4.8,
        reviewCount: 25,
        verified: true,
        isMember: true,
        avatarColor: '#1B4332'
      },
      {
        id: 'u3',
        name: 'Dimas Arya',
        email: 'lokakopi@rebumi.id',
        phone: '0856-4812-9031',
        role: 'pemasok',
        location: 'Sukolilo, Surabaya',
        shopName: 'Kedai Kopi Loka Keputih',
        bio: 'Kedai kopi komunitas dekat kampus. Ampas kopi dikeringkan rapi setiap sore.',
        rating: 4.9,
        reviewCount: 18,
        verified: true,
        isMember: true,
        avatarColor: '#40916C'
      },
      {
        id: 'u4',
        name: 'Hendra Wijaya',
        email: 'dapurkemas@rebumi.id',
        phone: '0817-9234-1180',
        role: 'pemasok',
        location: 'Gubeng, Surabaya',
        shopName: 'Dapur Kemas Gubeng',
        bio: 'Distributor bahan kue & percetakan lokal. Kardus & karton selalu kering dan bersih.',
        rating: 4.7,
        reviewCount: 14,
        verified: true,
        isMember: false,
        avatarColor: '#52796F'
      },
      {
        id: 'u5',
        name: 'Budi Santoso',
        email: 'kayudarmo@rebumi.id',
        phone: '0821-3349-6701',
        role: 'pemasok',
        location: 'Wonokromo, Surabaya',
        shopName: 'Bengkel Kayu Darmo',
        bio: 'Pengrajin furnitur pinus & jati belanda. Sisa potongan rapi cocok untuk kerajinan.',
        rating: 4.9,
        reviewCount: 11,
        verified: true,
        isMember: false,
        avatarColor: '#3A5A40'
      },
      {
        id: 'u6',
        name: 'Areniite (Admin)',
        email: 'admin@rebumi.id',
        phone: '0811-2200-3344',
        role: 'admin',
        location: 'Surabaya',
        shopName: 'Tim Moderasi ReBumi',
        bio: 'Moderator kelayakan material dan pengelola ekosistem ReBumi Surabaya.',
        rating: 5.0,
        reviewCount: 0,
        verified: true,
        isMember: true,
        avatarColor: '#1B4332'
      }
    ],
    listings: [
      {
        id: 'l1',
        sellerId: 'u2',
        title: 'Kain Perca Katun Motif Ceria',
        category: 'kain',
        price: 15000,
        isFree: false,
        stock: 5,
        unit: 'kg',
        condition: 'Baik',
        location: 'Rungkut, Surabaya',
        description: 'Kain perca katun Jepang & lokal sisa potongan kemeja dengan kondisi bersih, kering, dan ukuran cukup lebar (20–45 cm). Sangat cocok untuk kerajinan pouch, scrunchie, totebag patchwork, atau produk kreatif lainnya.',
        handoverNote: 'Bisa diambil langsung di workshop Rungkut (09.00–17.00) atau dikirim pakai kurir instan area Surabaya.',
        image: 'https://images.pexels.com/photos/24513121/pexels-photo-24513121.jpeg?auto=compress&cs=tinysrgb&w=900',
        gallery: [
          'https://images.pexels.com/photos/24513121/pexels-photo-24513121.jpeg?auto=compress&cs=tinysrgb&w=900',
          'https://images.pexels.com/photos/4109759/pexels-photo-4109759.jpeg?auto=compress&cs=tinysrgb&w=900'
        ],
        status: 'approved', // pending | approved | revision | inactive
        revisionReason: '',
        isPromoted: true,
        createdAt: '2026-11-28T09:15:00+07:00'
      },
      {
        id: 'l2',
        sellerId: 'u4',
        title: 'Kardus Bekas Bersih Lipat Rapi',
        category: 'kardus',
        price: 10000,
        isFree: false,
        stock: 10,
        unit: 'kg',
        condition: 'Sangat Baik',
        location: 'Gubeng, Surabaya',
        description: 'Kardus bekas kemasan bahan baku kering, bebas minyak dan bau. Sudah dilipat pipih dan diikat rapi per bundel. Ideal untuk kemasan pengiriman UMKM atau kerajinan maket mahasiswa.',
        handoverNote: 'Pengambilan mandiri di ruko area Gubeng atau disepakati via chat.',
        image: 'img/prod-kardus.jpg',
        gallery: ['img/prod-kardus.jpg', 'https://images.unsplash.com/photo-1680281707970-fa96c99f2ada?auto=format&fit=crop&w=900&q=80'],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-28T11:30:00+07:00'
      },
      {
        id: 'l3',
        sellerId: 'u3',
        title: 'Botol Plastik PET Bening Bersih',
        category: 'plastik',
        price: 8000,
        isFree: false,
        stock: 15,
        unit: 'kg',
        condition: 'Baik',
        location: 'Sukolilo, Surabaya',
        description: 'Botol plastik PET transparan ukuran 600 ml dan 1,5 liter yang sudah dibilas bersih, dilepas labelnya, dan dikeringkan. Siap diolah menjadi filamen kreatif, pot vertikal, atau proyek komunitas daur ulang.',
        handoverNote: 'Ambil langsung di belakang kedai Keputih setiap sore jam 16.00–20.00.',
        image: 'https://images.unsplash.com/photo-1743342716826-1fb32cc467d9?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1743342716826-1fb32cc467d9?auto=format&fit=crop&w=900&q=80',
          'https://images.unsplash.com/photo-1653406384710-08688ec6b979?auto=format&fit=crop&w=900&q=80'
        ],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-28T13:00:00+07:00'
      },
      {
        id: 'l4',
        sellerId: 'u3',
        title: 'Ampas Kopi Arabika Kering Siap Olah',
        category: 'ampas-kopi',
        price: 0,
        isFree: true,
        stock: 8,
        unit: 'kg',
        condition: 'Sangat Baik',
        location: 'Sukolilo, Surabaya',
        description: 'Ampas kopi espresso blend (70% Arabika, 30% Robusta) yang sudah dijemur kering agar tidak berjamur. Dibagikan gratis untuk pengrajin sabun natural, body scrub, pewangi ruangan, atau pupuk tanaman hias.',
        handoverNote: 'Gratis! Cukup bawa kantong sendiri saat ambil di Kedai Kopi Loka Keputih.',
        image: 'https://images.unsplash.com/photo-1756460134962-a2890033b968?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1756460134962-a2890033b968?auto=format&fit=crop&w=900&q=80',
          'https://images.unsplash.com/photo-1757044772748-2d0f148c44d9?auto=format&fit=crop&w=900&q=80'
        ],
        status: 'approved',
        revisionReason: '',
        isPromoted: true,
        createdAt: '2026-11-28T15:20:00+07:00'
      },
      {
        id: 'l5',
        sellerId: 'u5',
        title: 'Potongan Kayu Pinus Sisa Furnitur',
        category: 'kayu',
        price: 25000,
        isFree: false,
        stock: 12,
        unit: 'kg',
        condition: 'Sangat Baik',
        location: 'Wonokromo, Surabaya',
        description: 'Potongan kayu jati belanda/pinus kering dan sudah diserut halus (panjang 15–40 cm). Bebas paku dan rayap. Cocok untuk tatakan gelas (coaster), rak mini, papan nama kafe, atau kerajinan ukir.',
        handoverNote: 'Bisa pilih langsung di bengkel Wonokromo atau kirim via kurir motor.',
        image: 'https://plus.unsplash.com/premium_photo-1663013472911-9015c45a47ce?fm=jpg&q=80&w=900&auto=format&fit=crop',
        gallery: ['https://plus.unsplash.com/premium_photo-1663013472911-9015c45a47ce?fm=jpg&q=80&w=900&auto=format&fit=crop'],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T07:45:00+07:00'
      },
      {
        id: 'l6',
        sellerId: 'u2',
        title: 'Kain Denim Jeans Sisa Konveksi',
        category: 'kain',
        price: 18000,
        isFree: false,
        stock: 7,
        unit: 'kg',
        condition: 'Baik',
        location: 'Rungkut, Surabaya',
        description: 'Sisa potongan kain denim ketebalan 10–12 oz warna indigo, biru muda, dan washed blue. Bahan kuat dan rapi, sangat dicari pengrajin tas upcycle, apron barista, dan dompet kanvas.',
        handoverNote: 'Tersedia untuk pickup harian di Rungkut Industri.',
        image: 'https://images.pexels.com/photos/4109759/pexels-photo-4109759.jpeg?auto=compress&cs=tinysrgb&w=900',
        gallery: [
          'https://images.pexels.com/photos/4109759/pexels-photo-4109759.jpeg?auto=compress&cs=tinysrgb&w=900',
          'https://images.pexels.com/photos/10133274/pexels-photo-10133274.jpeg?auto=compress&cs=tinysrgb&w=900'
        ],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T08:10:00+07:00'
      },
      {
        id: 'l7',
        sellerId: 'u3',
        title: 'Toples & Botol Kaca Sirup Bersih',
        category: 'lainnya',
        price: 12000,
        isFree: false,
        stock: 20,
        unit: 'pcs',
        condition: 'Sangat Baik',
        location: 'Mulyorejo, Surabaya',
        description: 'Botol kaca bekas sirup kopi & toples selai bening lengkap dengan tutupnya. Sudah dicuci air hangat dan bersih dari sisa stiker. Cocok untuk lilin aromaterapi, terrarium mini, atau wadah bumbu.',
        handoverNote: 'Disarankan ambil langsung agar aman saat pengangkutan.',
        image: 'https://images.unsplash.com/photo-1653406384710-08688ec6b979?auto=format&fit=crop&w=900&q=80',
        gallery: ['https://images.unsplash.com/photo-1653406384710-08688ec6b979?auto=format&fit=crop&w=900&q=80'],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T09:05:00+07:00'
      },
      {
        id: 'l8',
        sellerId: 'u4',
        title: 'Sisa Kertas Kraft & Karton Percetakan',
        category: 'kardus',
        price: 0,
        isFree: true,
        stock: 6,
        unit: 'kg',
        condition: 'Baik',
        location: 'Gubeng, Surabaya',
        description: 'Potongan pinggir kertas kraft coklat 200 gsm dan art carton putih bersih sisa potong percetakan. Ukuran bervariasi (A5 hingga A4). Gratis untuk komunitas seni, hangtag UMKM, atau buku sketsa daur ulang.',
        handoverNote: 'Gratis untuk diambil di Gubeng hari Senin–Sabtu.',
        image: 'https://images.unsplash.com/photo-1680281707970-fa96c99f2ada?auto=format&fit=crop&w=900&q=80',
        gallery: ['https://images.unsplash.com/photo-1680281707970-fa96c99f2ada?auto=format&fit=crop&w=900&q=80', 'img/prod-kardus.jpg'],
        status: 'approved',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T10:00:00+07:00'
      },
      {
        id: 'l9',
        sellerId: 'u3',
        title: 'Ampas Kopi Robusta Harian Fresh',
        category: 'ampas-kopi',
        price: 12000,
        isFree: false,
        stock: 8,
        unit: 'kg',
        condition: 'Baik',
        location: 'Sukolilo, Surabaya',
        description: 'Ampas kopi robusta murni baru disaring pagi ini, aroma masih sangat kuat. Dikemas dalam karung kertas bersih. Menunggu pemeriksaan kelayakan oleh admin ReBumi.',
        handoverNote: 'Ambil sore di area Keputih.',
        image: 'https://images.unsplash.com/photo-1756460134962-a2890033b968?auto=format&fit=crop&w=900&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1756460134962-a2890033b968?auto=format&fit=crop&w=900&q=80',
          'https://images.unsplash.com/photo-1757044772748-2d0f148c44d9?auto=format&fit=crop&w=900&q=80'
        ],
        status: 'pending',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T12:40:00+07:00'
      },
      {
        id: 'l10',
        sellerId: 'u4',
        title: 'Kardus Ekspedisi Tebal Double Wall',
        category: 'kardus',
        price: 14000,
        isFree: false,
        stock: 12,
        unit: 'kg',
        condition: 'Sangat Baik',
        location: 'Sidoarjo',
        description: 'Kardus tebal double wall bekas kiriman elektronik kering. Tidak penyok, cocok untuk pindahan atau bahan rak kardus kreatif.',
        handoverNote: 'Bisa COD di perbatasan Waru / Sidoarjo.',
        image: 'img/prod-kardus.jpg',
        gallery: ['img/prod-kardus.jpg'],
        status: 'pending',
        revisionReason: '',
        isPromoted: false,
        createdAt: '2026-11-29T13:15:00+07:00'
      }
    ],
    requests: [
      {
        id: 'req1',
        listingId: 'l1',
        buyerId: 'u1',
        sellerId: 'u2',
        quantity: 2,
        unit: 'kg',
        unitPrice: 15000,
        totalPrice: 30000,
        isFree: false,
        note: 'Halo Bu Sari, saya butuh 2 kg untuk bahan tugas kriya & totebag. Bisa ambil besok siang?',
        status: 'awaiting_payment', // pending | awaiting_payment | payment_reported | handover | completed | rejected | cancelled
        paymentInfo: null,
        hasReviewed: false,
        createdAt: '2026-11-29T10:30:00+07:00',
        updatedAt: '2026-11-29T11:00:00+07:00'
      },
      {
        id: 'req2',
        listingId: 'l4',
        buyerId: 'u1',
        sellerId: 'u3',
        quantity: 3,
        unit: 'kg',
        unitPrice: 0,
        totalPrice: 0,
        isFree: true,
        note: 'Mau ambil 3 kg untuk percobaan sabun organik komunitas kampus.',
        status: 'completed',
        paymentInfo: null,
        hasReviewed: true,
        createdAt: '2026-11-27T14:00:00+07:00',
        updatedAt: '2026-11-28T16:00:00+07:00'
      }
    ],
    reviews: [
      {
        id: 'rev1',
        listingId: 'l1',
        sellerId: 'u2',
        buyerId: 'u1',
        buyerName: 'Nadia Kusuma (Pengrajin Pouch)',
        rating: 5,
        comment: 'Kain percanya bersih banget, motifnya lucu-lucu dan ukurannya masih lebar. Bu Sari juga ramah waktu serah terima!',
        createdAt: '2026-11-25T16:20:00+07:00'
      },
      {
        id: 'rev2',
        listingId: 'l1',
        sellerId: 'u2',
        buyerId: 'u4',
        buyerName: 'Komunitas Jahit Suroboyo',
        rating: 5,
        comment: 'Sudah langganan 3 kali lewat ReBumi. Hemat biaya bahan baku sampai 60% untuk workshop ibu-ibu.',
        createdAt: '2026-11-26T10:05:00+07:00'
      },
      {
        id: 'rev3',
        listingId: 'l4',
        sellerId: 'u3',
        buyerId: 'u1',
        buyerName: 'Raka Pratama',
        rating: 5,
        comment: 'Ampas kopinya benar-benar kering dan wangi, nggak apek sama sekali. Terima kasih sudah berbagi gratis!',
        createdAt: '2026-11-28T16:30:00+07:00'
      }
    ],
    wishlist: ['l1', 'l5'],
    chats: {
      'l1': [
        {
          senderId: 'u2',
          senderName: 'Toko Hijau Konveksi',
          text: 'Halo! Kain perca katunnya masih tersedia 5 kg ya, mayoritas motif floral dan kotak-kotak bersih.',
          time: '10:15'
        }
      ],
      'l4': [
        {
          senderId: 'u3',
          senderName: 'Kedai Kopi Loka Keputih',
          text: 'Halo kak, ampas kopi kering siap diambil gratis sore ini ya. Tinggal ajukan permintaan dulu biar kami sisihkan.',
          time: '13:40'
        }
      ]
    },
    notifications: [
      {
        id: 'n1',
        userId: 'u1',
        text: 'Permintaan 2 kg Kain Perca Katun telah diterima oleh Toko Hijau Konveksi. Silakan lakukan pembayaran mandiri.',
        read: false,
        time: '1 jam lalu'
      },
      {
        id: 'n2',
        userId: 'u6',
        text: 'Ada 2 listing baru menunggu moderasi kelayakan bahan di Panel Admin.',
        read: false,
        time: '30 menit lalu'
      }
    ]
  };

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = JSON.parse(raw);
      } else {
        state = JSON.parse(JSON.stringify(SEED_DATA));
        save();
      }
    } catch (e) {
      console.warn('Gagal membaca localStorage, menggunakan data awal:', e);
      state = JSON.parse(JSON.stringify(SEED_DATA));
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Gagal menyimpan ke localStorage:', e);
    }
  }

  function reset() {
    state = JSON.parse(JSON.stringify(SEED_DATA));
    save();
    return state;
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getCategories() {
    return DEFAULT_CATEGORIES;
  }

  function getLocations() {
    return LOCATIONS;
  }

  function getUsers() {
    return getState().users;
  }

  function getUserById(id) {
    return getState().users.find(u => u.id === id) || null;
  }

  function getCurrentUser() {
    const s = getState();
    return s.users.find(u => u.id === s.currentUserId) || s.users[0];
  }

  function setCurrentUser(userId) {
    const s = getState();
    if (s.users.some(u => u.id === userId)) {
      s.currentUserId = userId;
      save();
      return true;
    }
    return false;
  }

  function addUser(user) {
    const s = getState();
    s.users.push(user);
    save();
    return user;
  }

  function getListings() {
    return getState().listings;
  }

  function getListingById(id) {
    return getState().listings.find(l => l.id === id) || null;
  }

  function addListing(listing) {
    const s = getState();
    s.listings.unshift(listing);
    save();
    return listing;
  }

  function updateListing(id, updates) {
    const s = getState();
    const idx = s.listings.findIndex(l => l.id === id);
    if (idx === -1) return null;
    s.listings[idx] = { ...s.listings[idx], ...updates };
    save();
    return s.listings[idx];
  }

  function deleteListing(id) {
    const s = getState();
    s.listings = s.listings.filter(l => l.id !== id);
    save();
  }

  function getRequests() {
    return getState().requests;
  }

  function getRequestById(id) {
    return getState().requests.find(r => r.id === id) || null;
  }

  function addRequest(req) {
    const s = getState();
    s.requests.unshift(req);
    save();
    return req;
  }

  function updateRequest(id, updates) {
    const s = getState();
    const idx = s.requests.findIndex(r => r.id === id);
    if (idx === -1) return null;
    s.requests[idx] = { ...s.requests[idx], ...updates, updatedAt: new Date().toISOString() };
    save();
    return s.requests[idx];
  }

  function getReviewsByListing(listingId) {
    return getState().reviews.filter(r => r.listingId === listingId);
  }

  function getReviewsBySeller(sellerId) {
    return getState().reviews.filter(r => r.sellerId === sellerId);
  }

  function addReview(review) {
    const s = getState();
    s.reviews.unshift(review);
    // Update seller average rating
    const seller = s.users.find(u => u.id === review.sellerId);
    if (seller) {
      const sellerReviews = s.reviews.filter(r => r.sellerId === review.sellerId);
      const sum = sellerReviews.reduce((acc, r) => acc + r.rating, 0);
      seller.reviewCount = sellerReviews.length;
      seller.rating = Number((sum / sellerReviews.length).toFixed(1));
    }
    save();
    return review;
  }

  function getWishlist() {
    return getState().wishlist || [];
  }

  function toggleWishlist(listingId) {
    const s = getState();
    if (!s.wishlist) s.wishlist = [];
    const idx = s.wishlist.indexOf(listingId);
    if (idx >= 0) {
      s.wishlist.splice(idx, 1);
      save();
      return false;
    } else {
      s.wishlist.push(listingId);
      save();
      return true;
    }
  }

  function getChats(listingId) {
    const s = getState();
    if (!s.chats) s.chats = {};
    return s.chats[listingId] || [];
  }

  function addChatMessage(listingId, msg) {
    const s = getState();
    if (!s.chats) s.chats = {};
    if (!s.chats[listingId]) s.chats[listingId] = [];
    s.chats[listingId].push(msg);
    save();
    return s.chats[listingId];
  }

  function getNotifications(userId) {
    return (getState().notifications || []).filter(n => n.userId === userId);
  }

  function addNotification(userId, text) {
    const s = getState();
    if (!s.notifications) s.notifications = [];
    s.notifications.unshift({
      id: 'n_' + Date.now(),
      userId,
      text,
      read: false,
      time: 'Baru saja'
    });
    save();
  }

  function markNotificationsRead(userId) {
    const s = getState();
    (s.notifications || []).forEach(n => {
      if (n.userId === userId) n.read = true;
    });
    save();
  }

  // Initialize on script load
  load();

  return {
    getState,
    save,
    reset,
    getCategories,
    getLocations,
    getUsers,
    getUserById,
    getCurrentUser,
    setCurrentUser,
    addUser,
    getListings,
    getListingById,
    addListing,
    updateListing,
    deleteListing,
    getRequests,
    getRequestById,
    addRequest,
    updateRequest,
    getReviewsByListing,
    getReviewsBySeller,
    addReview,
    getWishlist,
    toggleWishlist,
    getChats,
    addChatMessage,
    getNotifications,
    addNotification,
    markNotificationsRead
  };
})();
