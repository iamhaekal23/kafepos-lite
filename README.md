# KafePOS Lite

Aplikasi kasir (*Point of Sale*) dan manajemen inventaris berbasis web yang ringan untuk operasional UMKM dan kedai kopi.

## Fitur Utama
- **Dashboard Operasional**: Ringkasan jumlah menu aktif, total transaksi harian, omzet harian, dan 5 transaksi terakhir.
- **Manajemen Produk & Stok**: Tambah, lihat, ubah, dan hapus data menu beserta kategori, harga, dan stok.
- **Transaksi Kasir**: Pemilihan multi-item pesanan, input diskon persentase, pratinjau perhitungan otomatis, serta pembaruan stok.
- **Riwayat & Struk Transaksi**: Daftar seluruh nota transaksi lengkap dengan rincian item dan tampilan struk siap cetak.

## Teknologi
- **Backend**: Node.js & Express.js
- **Template Engine**: EJS (*Embedded JavaScript*)
- **Basis Data**: SQLite (`data/kafepos.db`)

## Instalasi & Cara Menjalankan
1. Pastikan **Node.js** (v18 atau lebih baru) sudah terpasang.
2. Instal seluruh dependensi:
   ```bash
   npm install
   ```
3. Jalankan server aplikasi:
   ```bash
   npm start
   ```
4. Buka peramban dan akses `http://localhost:3000`.
