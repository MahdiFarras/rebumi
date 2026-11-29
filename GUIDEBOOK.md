# Guidebook Teknis & Bedah Kode — Website ReBumi

Panduan ini dibuat untuk memudahkan pemahaman seluruh struktur, alur kerja, dan fungsi **setiap bagian kode** pada prototipe website **ReBumi** (*Waste Today, Resource Tomorrow*). Cocok digunakan sebagai pegangan pengembangan di **VS Code** maupun persiapan presentasi & tanya jawab Tugas Besar Sistem Informasi Bisnis.

---

## 1. Arsitektur Sistem (Three-Tier Architecture)

Sesuai **Bab 3.1 Laporan ReBumi**, kode dipisahkan menjadi 3 lapisan (*tier*) yang saling terhubung secara terstruktur:

```mermaid
flowchart TB
    subgraph T1["TIER 1: PRESENTATION LAYER (Tampilan & Interaksi)"]
        HTML["index.html<br/>Struktur 5 Halaman, Modal, Chat"]
        CSS["css/style.css<br/>Tema Hijau-Krem-Putih & Responsif"]
        PRES["js/presentation.js<br/>Render UI, Filter, Event Klik & Form"]
    end

    subgraph T2["TIER 2: APPLICATION LAYER (Logika Bisnis)"]
        APP["js/application.js<br/>Validasi Stok, Alur 9 Tahap, Komisi 7%, Moderasi Admin"]
    end

    subgraph T3["TIER 3: DATA LAYER (Penyimpanan Data)"]
        DATA["js/data.js<br/>Simulasi Database (localStorage) & Data Awal Surabaya"]
    end

    T1 <-->|"Permintaan aksi & hasil render"| T2
    T2 <-->|"Simpan, baca, ubah, hapus data"| T3
```

### Mengapa urutan `<script>` di bagian bawah `index.html` penting?
```html
<script src="js/data.js"></script>         <!-- 1. Muat database dulu -->
<script src="js/application.js"></script>  <!-- 2. Muat logika bisnis yang memanggil ReBumiDB -->
<script src="js/presentation.js"></script> <!-- 3. Muat UI yang memanggil ReBumiApp & ReBumiDB -->
```
Jika urutannya terbalik, layar akan error karena `application.js` membutuhkan `ReBumiDB`, dan `presentation.js` membutuhkan `ReBumiApp`.

---

## 2. Peta Folder & File

| File / Folder | Lapisan Arsitektur | Fungsi Utama |
| :--- | :--- | :--- |
| `index.html` | Presentation Layer | Kerangka utama seluruh halaman, formulir, modal popup, dan panel chat |
| `css/style.css` | Presentation Layer | Pengaturan warna brand, tipografi, tata letak kartu, animasi, dan tampilan HP |
| `js/presentation.js` | Presentation Layer | Menggambar data ke HTML, menangani klik tombol, pencarian, dan unggah foto |
| `js/application.js` | Application Layer | Otak bisnis ReBumi: cek stok, kunci stok, alur transaksi 9 tahap, moderasi |
| `js/data.js` | Data Layer | Menyimpan data pengguna, katalog bahan, pesanan, ulasan, dan chat ke `localStorage` |
| `img/prod-kardus.jpg` | Aset Visual | Foto lokal kardus bersih (sekaligus fallback otomatis jika koneksi internet mati) |
| `README.md` | Dokumentasi | Ringkasan proyek di halaman depan GitHub |
| `GUIDEBOOK.md` | Dokumentasi | Buku panduan teknis & penjelasan tiap kode (file ini) |

---

## 3. Bedah Kode File per File

### A. `index.html` — Kerangka Halaman (Presentation Layer)

File ini menggunakan konsep **Single Page Application (SPA)** ringan: semua halaman ada di satu file, lalu `presentation.js` menampilkan halaman yang sedang aktif saja (`class="view-section active"`).

| Bagian / ID di `index.html` | Kegunaan |
| :--- | :--- |
| `<header class="navbar">` | Bar navigasi atas yang menempel (*sticky*), berisi logo ReBumi, menu 5 halaman, tombol notifikasi (`#notifBtn`), dan tombol ganti akun demo (`#accountBtn`). |
| `<section id="view-home">` | **Halaman 1 — Beranda**: Hero banner (*"Beri Nilai Baru untuk Setiap Sisa"*), kotak pencarian utama (`#heroSearchForm`), statistik dampak lingkungan (`#heroStats`), grid kategori (`#homeCategoryGrid`), daftar produk terbaru (`#homeProductGrid`), dan penjelasan singkat cara kerja. |
| `<section id="view-catalog">` | **Halaman 2 — Katalog Bahan**: Toolbar pencarian (`#catalogSearch`), dropdown filter lokasi (`#filterLocation`), filter gratis/berbayar (`#filterPriceType`), urutkan (`#filterSort`), chip kategori (`#catalogCategoryChips`), tombol ubah tampilan Grid/Daftar, dan wadah kartu produk (`#catalogGrid`). |
| `<section id="view-sell">` | **Halaman 3 — Jual Bahan Sisa**: Formulir 2 kolom untuk pemasok (`#sellForm`). Kiri: area unggah foto (`#uploadDropzone`) + pilihan foto contoh (`#sampleThumbs`). Kanan: input kategori, nama, deskripsi, stok, satuan, centang **Gratis/Donasi** (`#sellIsFree`), harga, kondisi, lokasi, dan catatan serah terima. |
| `<section id="view-orders">` | **Halaman 4 — Aktivitas & Transaksi**: Memiliki 3 tab (`Permintaan Saya`, `Permintaan Masuk`, `Kelola Listing & Stok Saya`) yang merender daftar pesanan dan stok ke `#ordersContent`. |
| `<section id="view-admin">` | **Halaman 5 — Panel Moderasi Admin**: Menampilkan 4 kartu statistik platform (`#adminStatsGrid`) dan antrean listing baru yang perlu diperiksa kelayakannya (`#adminPendingList`). |
| `<div id="detailModal">` | **Modal Detail Produk**: Popup besar saat kartu produk diklik, menampilkan foto besar, profil penjual, rating, pengatur jumlah (`- 1 +`), estimasi biaya, tombol ajukan permintaan, dan ulasan pembeli. |
| `<div id="authModal">` | **Modal Daftar Akun**: Formulir pendaftaran akun baru sebagai Pemasok, Pembeli, atau Keduanya. |
| `<div id="paymentModal">` | **Modal Laporan Pembayaran**: Formulir tahap 7 fase pilot bagi pembeli untuk melaporkan metode bayar & nomor referensi bukti transfer. |
| `<div id="reviewModal">` | **Modal Ulasan**: Formulir tahap 9 bagi pembeli untuk memberi rating bintang 1–5 dan komentar setelah transaksi selesai. |
| `<aside id="chatDrawer">` | **Panel Chat Mengambang**: Jendela obrolan di pojok kanan bawah untuk komunikasi antara pembeli dan pemasok terkait jadwal pengambilan bahan. |
| `<div id="toastContainer">` | **Notifikasi Toast**: Pesan pop-up singkat di bawah layar setiap kali aksi berhasil atau gagal (misal: *"Permintaan berhasil diajukan!"*). |

---

### B. `css/style.css` — Desain Visual & Responsivitas (Presentation Layer)

| Blok CSS | Kegunaan |
| :--- | :--- |
| `:root { ... }` | **Design Tokens / Variabel Warna**: Menyimpan palet resmi ReBumi (`--bg-cream: #FAF8F3`, `--green-900: #1B4332`, `--green-700: #2D6A4F`, `--amber-600`). Ubah warna di sini jika ingin mengganti tema seluruh website sekaligus. |
| `.navbar`, `.dropdown-menu` | Mengatur header kaca transparan (`backdrop-filter: blur`) serta menu dropdown notifikasi dan ganti akun. |
| `.hero-card`, `.hero-photo-frame`, `.hero-float-card` | Mengatur tampilan hero 2 kolom dengan gradasi krem-hijau lembut, bingkai foto, dan kartu info mengambang (*"Bebas Biaya Listing"*). |
| `.category-grid`, `.product-grid`, `.product-card` | Mengatur tata letak kartu kategori (6 kolom) dan kartu produk (4 kolom), efek zoom halus saat kursor diarahkan ke foto, serta mode tampilan daftar (`.product-grid.list-view`). |
| `.badge-*` | Mengatur label kecil warna-warni: `.badge-free` (Gratis), `.badge-promoted` (Pilihan), `.badge-soldout` (Stok Habis), `.badge-condition` (Baik/Sangat Baik), `.badge-pending` (Menunggu Moderasi). |
| `.sell-card`, `.upload-dropzone` | Mengatur tata letak formulir Jual Bahan 2 kolom dan area klik unggah foto bergaris putus-putus. |
| `.order-card`, `.stepper`, `.step-pill` | Mengatur tampilan kartu transaksi dan indikator alur tahapan transaksi (tahap selesai berwarna hijau muda, tahap aktif berwarna hijau tua). |
| `.modal-backdrop`, `.modal-box`, `.chat-drawer` | Mengatur lapisan gelap di belakang popup, animasi muncul (`@keyframes popIn`), dan panel chat di pojok kanan bawah. |
| `@media (max-width: 1024px)` & `768px` | **Responsivitas Tablet & HP**: Mengubah grid 4 kolom menjadi 2 kolom (tablet) dan 1 kolom (HP), serta menyembunyikan menu atas menjadi tombol hamburger (`.mobile-menu-btn`). |

---

### C. `js/data.js` — Database & Penyimpanan (Tier 3: Data Layer)

Dibungkus dalam modul `ReBumiDB` agar variabel internal tidak bertabrakan dengan file lain.

| Bagian / Fungsi di `js/data.js` | Kegunaan |
| :--- | :--- |
| `STORAGE_KEY` | Nama kunci penyimpanan di browser (`rebumi_marketplace_db_v1`). Semua data tersimpan di `localStorage` sehingga tidak hilang saat halaman di-refresh. |
| `DEFAULT_CATEGORIES` | Daftar 6 kategori bahan sisa (`kain`, `kardus`, `plastik`, `ampas-kopi`, `kayu`, `lainnya`) beserta nama ikonnya. |
| `LOCATIONS` | Daftar kecamatan/area pilot di Surabaya & Sidoarjo (`Sukolilo`, `Rungkut`, `Gubeng`, `Mulyorejo`, `Wonokromo`, `Darmo`, `Tandes`, `Sidoarjo`). |
| `SEED_DATA` | **Data Awal Simulasi**: Berisi 6 akun demo (pembeli, UMKM pemasok, admin), 10 listing bahan (8 sudah tayang + 2 menunggu moderasi admin), 2 contoh transaksi, 3 ulasan awal, daftar wishlist, isi chat awal, dan notifikasi. |
| `load()` & `save()` | Membaca data dari `localStorage` saat web dibuka (atau memakai `SEED_DATA` jika pertama kali), dan menyimpan perubahan kembali ke `localStorage`. |
| `reset()` | Mengembalikan seluruh data ke `SEED_DATA` awal (dipanggil oleh tombol **Reset** di dropdown akun). |
| `getUsers()`, `getUserById()`, `getCurrentUser()`, `setCurrentUser()`, `addUser()` | Operasi baca/tulis data akun pengguna dan pengelolaan akun yang sedang login. |
| `getListings()`, `getListingById()`, `addListing()`, `updateListing()`, `deleteListing()` | Operasi **CRUD** (*Create, Read, Update, Delete*) untuk data katalog bahan sisa. |
| `getRequests()`, `getRequestById()`, `addRequest()`, `updateRequest()` | Operasi baca/tulis data pengajuan permintaan & status transaksi. |
| `getReviewsByListing()`, `addReview()` | Mengambil ulasan suatu bahan serta menambahkan ulasan baru sambil **otomatis menghitung ulang rata-rata rating pemasok**. |
| `getWishlist()`, `toggleWishlist()` | Menyimpan atau menghapus bahan dari daftar favorit pengguna. |
| `getChats()`, `addChatMessage()` | Mengambil dan menyimpan riwayat pesan chat berdasarkan ID listing. |
| `getNotifications()`, `addNotification()`, `markNotificationsRead()` | Mengelola daftar notifikasi per pengguna. |

---

### D. `js/application.js` — Logika Bisnis (Tier 2: Application Layer)

Dibungkus dalam modul `ReBumiApp`. File inilah yang menerjemahkan aturan bisnis di **Bab 3.4 Laporan ReBumi** menjadi kode nyata.

| Fungsi di `js/application.js` | Kegunaan & Aturan Bisnis yang Diterapkan |
| :--- | :--- |
| `formatRupiah(amount)` | Mengubah angka `15000` menjadi `"Rp 15.000"`, atau `"Gratis"` jika nilainya `0`. |
| `calculateCommission(totalAmount)` | Menghitung transparansi biaya: pada fase pilot komisi `Rp 0`, sekaligus menampilkan simulasi **komisi 7%** (`COMMISSION_RATE = 0.07`) untuk fase monetisasi. |
| `switchAccount(userId)` | Berpindah peran demo (Pembeli / Pemasok UMKM / Admin) dengan 1 klik. |
| `registerUser(data)` | Memvalidasi input pendaftaran dan membuat akun baru; jika email sudah ada, langsung login ke akun tersebut. |
| `getApprovedListings(filters)` | **Mesin Pencarian & Filter**: Hanya mengambil listing berstatus `'approved'`, lalu menyaring berdasarkan kata kunci, kategori, lokasi, kondisi, gratis/berbayar, serta mengurutkan (stok tersedia & promosi diprioritaskan di atas). |
| `createListing(formData)` | Memvalidasi formulir Jual Bahan (stok ≥ 1, harga valid jika berbayar), menyimpan dengan status `'pending'` agar **wajib melalui moderasi Admin**, dan mengirim notifikasi ke Admin. |
| `updateListingStock(id, newStock)` | Memperbarui jumlah stok bahan; jika diisi `0`, status ketersediaan di katalog otomatis tampil sebagai **Habis**. |
| `toggleListingStatus(id)` & `deleteListing(id)` | Menonaktifkan/mengaktifkan sementara atau menghapus listing milik pemasok. |
| `submitRequest(listingId, qty, note)` | **Tahap 5 (Pengajuan Permintaan)**: Memastikan pembeli tidak memesan barang sendiri, stok masih ada, dan jumlah diminta tidak melebihi stok tersedia. |
| `sellerRespondRequest(requestId, accept)` | **Tahap 6 (Konfirmasi & Kunci Stok)**: Sebelum menyetujui, sistem mengecek ulang stok terbaru (*concurrency check*). Jika diterima, stok langsung dikurangi/dikunci. Jika bahan **Gratis**, status langsung lompat ke `'handover'` (melewati pembayaran); jika **Berbayar**, masuk ke `'awaiting_payment'`. |
| `reportPayment(requestId, data)` | **Tahap 7a (Pembayaran Mandiri — Pembeli)**: Mencatat metode pembayaran & catatan bukti transfer, lalu memberi notifikasi ke pemasok. |
| `confirmPaymentReceived(requestId)` | **Tahap 7b (Konfirmasi Dana — Pemasok)**: Pemasok mengonfirmasi dana diterima sehingga transaksi lanjut ke tahap `'handover'` (Serah Terima Mandiri). |
| `completeTransaction(requestId)` | **Tahap 8 → 9**: Menandai serah terima selesai (`'completed'`) sehingga tombol beri ulasan terbuka. |
| `cancelRequest(requestId)` | **Pembatalan & Pengembalian Stok**: Jika transaksi dibatalkan setelah stok sempat dikunci/dialokasikan, jumlah stok **otomatis dikembalikan** ke listing asal. |
| `submitReview(requestId, rating, comment)` | **Tahap 9 (Ulasan)**: Menyimpan bintang (1–5) dan komentar setelah transaksi selesai, serta mencegah ulasan ganda (`hasReviewed: true`). |
| `moderateListing(listingId, approve, reason)` | **Tahap 3 (Moderasi Admin)**: Menyetujui listing agar tayang di katalog (`'approved'`) atau mengembalikannya ke pemasok (`'revision'`) disertai catatan perbaikan. |
| `getPlatformStats()` | Menghitung statistik live: jumlah listing menunggu moderasi, listing aktif, total kg material terselamatkan, dan total transaksi selesai. |
| `sendChat(listingId, text)` | Mengirim pesan chat ke database dan menyimulasikan balasan ramah otomatis dari mitra UMKM setelah 0,9 detik. |

---

### E. `js/presentation.js` — Pengendali Antarmuka (Tier 1: Presentation Layer)

Dibungkus dalam modul `window.ReBumiUI`. File ini menghubungkan interaksi pengguna di layar dengan `ReBumiApp`.

| Bagian / Fungsi di `js/presentation.js` | Kegunaan |
| :--- | :--- |
| `uiState` | Menyimpan kondisi tampilan sementara di layar (halaman aktif, filter katalog yang sedang dipilih, tab pesanan aktif, jumlah qty di modal detail, dan chat yang sedang dibuka). |
| `ICONS` | Kumpulan ikon SVG bersih (gunting kain, kardus, daur ulang, kopi, kayu, pin lokasi, hati favorit, bintang, chat) agar tampilan modern tanpa emoji mentah. |
| `showToast(message, isError)` | Menampilkan notifikasi singkat selama 3,2 detik setiap ada aksi pengguna. |
| `navigateTo(view)` | Berpindah antar 5 halaman (`home`, `catalog`, `sell`, `orders`, `admin`), memperbarui warna menu aktif, dan menggulir layar ke atas. |
| `createProductCardHTML(listing)` | Cetakan HTML untuk setiap kartu bahan sisa (foto, badge gratis/pilihan/habis, tombol hati favorit, harga, stok, lokasi, dan kondisi). |
| `renderNavbar()` | Memperbarui nama & inisial avatar akun aktif, angka badge merah/kuning pada menu **Pesanan** dan **Moderasi Admin**, isi notifikasi, serta daftar akun demo. |
| `renderHome()` & `renderCatalog()` | Mengisi statistik hero, kartu kategori, produk terbaru, dan hasil filter katalog ke dalam HTML. |
| `openDetailModal(listingId)` | Membangun isi popup detail produk lengkap dengan pemilih foto thumbnail, pengatur jumlah `- 1 +` yang menghitung total harga secara langsung, dan daftar ulasan. |
| `renderStepperHTML(req)` | Menggambar progress bar tahapan transaksi secara visual (3 langkah untuk Gratis, 5 langkah untuk Berbayar). |
| `renderOrders()` | Merender 3 tab: **Permintaan Saya** (tombol bayar, selesai, ulasan, batal), **Permintaan Masuk** (tombol terima & kunci stok, tolak, konfirmasi dana), dan **Kelola Listing** (edit stok langsung). |
| `renderAdmin()` | Merender 4 kartu statistik dampak lingkungan dan daftar kartu antrean moderasi listing lengkap dengan kolom alasan revisi. |
| `openChat()` & `refreshActiveChat()` | Membuka panel chat dan menggambar gelembung pesan (`me` di kanan hijau, `them` di kiri putih). |
| `bindEvents()` | **Event Listener Terpusat**: Menangkap semua klik tombol (menggunakan teknik *event delegation* lewat atribut `data-*`), input pencarian real-time, unggah file gambar (`FileReader`), dan pengiriman seluruh formulir. |
| `init()` | Fungsi awal yang otomatis berjalan saat halaman selesai dimuat (`DOMContentLoaded`). |

---

## 4. Cara Menjalankan & Mengedit di VS Code

### Menjalankan Website
1. Buka **VS Code** → **File → Open Folder...** → pilih folder `rebumi`.
2. Pasang ekstensi **Live Server** (*Ritwick Dey*) jika belum terpasang.
3. Klik kanan `index.html` → **Open with Live Server** (atau klik **Go Live** di kanan bawah).

### Tips Cepat Jika Ingin Kustomisasi
- **Ganti warna tema**: Edit variabel `--green-900`, `--green-700`, atau `--bg-cream` di baris paling atas `css/style.css`.
- **Tambah/ubah produk contoh**: Edit array `listings` di dalam `SEED_DATA` pada `js/data.js`, lalu klik tombol **Reset** di pojok kanan atas website agar `localStorage` memuat data terbaru.
- **Tambah kecamatan/kota baru**: Tambahkan nama wilayah ke array `LOCATIONS` di `js/data.js`.

---

## 5. Skenario Demo Presentasi (Alur Lengkap 9 Tahap)

Gunakan urutan ini agar seluruh fitur terlihat mulus saat presentasi di depan dosen:

1. **Sebagai Pembeli (`Raka Pratama` — akun default)**
   - Tunjukkan **Beranda**, coba ketik `"kain"` di search bar → otomatis masuk ke **Katalog**.
   - Klik **Kain Perca Katun Motif Ceria** → coba fitur **Chat Penjual** (akan dibalas otomatis oleh Toko Hijau) → klik **Ajukan Permintaan Bahan**.
2. **Sebagai Pemasok UMKM (Klik profil kanan atas → pilih `Sari Wulandari`)**
   - Masuk menu **Pesanan → tab Permintaan Masuk** → klik **Terima & Kunci Stok** (tunjukkan bahwa stok berkurang otomatis!).
3. **Kembali ke Pembeli (`Raka Pratama`)**
   - Masuk menu **Pesanan → Permintaan Saya** → klik **Laporkan Pembayaran** → isi metode & referensi bukti.
4. **Kembali ke Pemasok (`Sari Wulandari`)**
   - Klik **Konfirmasi Dana Diterima** → transaksi masuk tahap **Serah Terima Mandiri**.
5. **Penyelesaian & Ulasan (`Raka Pratama`)**
   - Klik **Tandai Serah Terima Selesai** → klik **★ Beri Ulasan** → rating pemasok otomatis ter-update.
6. **Demo Moderasi Admin (`Areniite (Admin)`)**
   - Masuk menu **Jual Bahan**, unggah 1 listing baru → lalu buka menu **Moderasi Admin** → klik **✓ Setujui & Tayangkan** dan tunjukkan listing tersebut langsung muncul di **Katalog**!
