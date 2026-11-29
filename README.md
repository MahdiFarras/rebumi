# ReBumi — Waste Today, Resource Tomorrow

**ReBumi** adalah marketplace berbasis website yang mempertemukan pemasok bahan sisa produktif (UMKM, kafe, rumah tangga, mahasiswa) dengan pengrajin, UMKM kreatif, dan komunitas daur ulang untuk mendukung ekonomi sirkular.

## Arsitektur Sistem (Three-Tier Architecture)

- **Presentation Layer**: `index.html`, `css/style.css`, `js/presentation.js`
- **Application Layer**: `js/application.js` (autentikasi, pencarian & filter, validasi stok, alur transaksi 9 tahap, moderasi admin)
- **Data Layer**: `js/data.js` (penyimpanan data persisten berbasis `localStorage`)

## Cara Menjalankan

1. Buka folder `rebumi` di **Visual Studio Code**.
2. Jalankan dengan ekstensi **Live Server** (`Open with Live Server` pada `index.html`), atau buka `index.html` langsung di browser.

## Dokumentasi & Bedah Kode

Baca panduan lengkap penjelasan tiap file, fungsi kode, serta skenario demo presentasi di **[GUIDEBOOK.md](./GUIDEBOOK.md)**.

---
*Tugas Besar 1 — DB234501 Sistem Informasi Bisnis (B), Departemen Manajemen Bisnis, Institut Teknologi Sepuluh Nopember (ITS) Surabaya.*
