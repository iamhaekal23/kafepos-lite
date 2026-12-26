# Dokumen Request Modification, Analisis Code Smell, dan Change Impact Analysis

## 1. Informasi Proyek & Tim Pemeliharaan (Kelompok 6)

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Perangkat Lunak** | KafePOS Lite (Aplikasi Kasir & Manajemen Menu Kafe) |
| **Repositori GitHub** | `https://github.com/iamhaekal23/kafepos-lite` |
| **Versi Baseline** | `v1.0-baseline` (dikunci pada branch `baseline`) |
| **Target Versi Pasca-Maintenance** | `v2.0-maintained` |
| **Model Proses Pemeliharaan** | *Change Mini-Cycle* (mengacu pada 3 fase inti SMLC: Memahami Kode, Memodifikasi Kode, Re-validasi Kode) |

### Daftar Anggota & Pembagian Peran Kerja

| No | NRP | Nama Anggota | Akun GitHub | Peran Utama | Cakupan Issue & Artefak |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | 233040116 | Haekal Khadafy | `@iamhaekal23` | Lead Maintainer & SCM Manager | Issue `#5` (MR-05), *Change Impact Analysis*, manajemen branch/PR, & koordinasi laporan |
| 2 | 233040130 | Roy Martin Silaban | `@roymss` | Corrective Maintenance Engineer | Issue `#1` & `#2` (MR-01, MR-02) & pembaruan `docs/maintained/01-analisis-kebutuhan.md` |
| 3 | 233040123 | Fikri Lazuardi Fadilla | `@FikriLazuardii` | Adaptive Maintenance Engineer (DB & Config) | Issue `#3` (MR-03) & pembaruan `docs/maintained/02-perancangan-sistem.md` |
| 4 | 233040121 | Azmii Rohmatullah | `@azmiirohmatullah` | Adaptive & Perfective Feature Engineer | Issue `#4` & `#6` (MR-04, MR-06), pembaruan `README.md`, & dokumentasi visual |
| 5 | 233040139 | Andhika Pramudya Syahputra | `@anka1504` | QA & Regression Test Engineer | Pengujian otomatis (Jest + Supertest), uji regresi, & `docs/maintained/03-pengujian-maintained.md` |

---

## 2. Daftar Request Modification (MR-01 s.d. MR-06)

Seluruh permintaan perubahan telah dicatat di GitHub Issues dengan label kategori `corrective`, `adaptive`, dan `perfective`:

| ID | GitHub Issue | Kategori | Tipe Perubahan | Ringkasan Permintaan Perubahan | PIC |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **MR-01** | `#1` | *Corrective* | *Recode* (Perbaikan *defect*) | Validasi kuantitas pesanan (`qty > 0`, bilangan bulat) dan validasi kecukupan stok sebelum pengurangan stok di basis data. | Roy Martin Silaban |
| **MR-02** | `#2` | *Corrective* | *Recode* (Perbaikan *defect*) | Perbaikan rumus pajak 10% agar dihitung dari nilai setelah diskon `(subtotal - discountAmount) * 0.10` serta validasi rentang diskon `0%–100%`. | Roy Martin Silaban |
| **MR-03** | `#3` | *Adaptive* | *Redesign* & *Recode* | Adaptasi konfigurasi lingkungan berbasis `.env` (`dotenv`) dan lapisan adapter basis data di `src/db.js` agar siap berpindah lingkungan/driver DB. | Fikri Lazuardi Fadilla |
| **MR-04** | `#4` | *Adaptive* | *Respecify* & *Recode* | Adaptasi keluaran riwayat transaksi ke format berkas `.csv` (`GET /transactions/export/csv`) agar kompatibel dengan perangkat lunak *spreadsheet*. | Azmii Rohmatullah |
| **MR-05** | `#5` | *Perfective* | *Redesign* & *Recode* (*Refactoring*) | Eliminasi *code smell* (*Duplicate Code*, *Long Method*, *Loose Equality*) melalui ekstraksi `src/utils/formatter.js` dan `src/services/transactionService.js` dengan tetap menjaga perilaku sistem (*behavior preservation*). | Haekal Khadafy |
| **MR-06** | `#6` | *Perfective* | *Respecify* & *Recode* | Penambahan pencarian nama/kode menu & filter kategori di halaman Produk/Kasir serta filter rentang tanggal & nomor nota pada Riwayat Transaksi. | Azmii Rohmatullah |

---

## 3. Hasil Analisis Kode Baseline & Temuan Code Smell

Sebelum modifikasi dilakukan, dilakukan pembacaan kode sumber pada versi `v1.0-baseline` untuk mengidentifikasi cacat fungsional (*defect*) dan gejala struktur kode (*code smell*).

### A. Temuan Cacat Fungsional (*Defects* — Target *Corrective*)

1. **Kuantitas Negatif & Stok Minus (`src/routes/transactions.js`, `src/views/cashier.ejs`)**
   - Pada handler `POST /transactions`, seleksi item menggunakan kondisi `if (!isNaN(parsedQty) && parsedQty != 0)`. Input negatif (misalnya `-2`) tetap dianggap valid dan saat query `UPDATE products SET stock = stock - ? WHERE id = ?` dijalankan, stok produk justru bertambah.
   - Tidak ada pengecekan apakah `sel.qty > matchedProduct.stock`, sehingga pembelian melebihi stok membuat nilai stok di basis data menjadi negatif.
   - Pada `src/views/cashier.ejs`, elemen `<input type="number" name="qty">` tidak memiliki atribut `min="0"` maupun `max="<%= p.stock %>"`.

2. **Kesalahan Kalkulasi Pajak & Rentang Diskon (`src/routes/transactions.js`, `src/views/cashier.ejs`)**
   - Baik di *backend* (`POST /transactions`) maupun pratinjau *frontend* (`recalculateTotal()`), pajak dihitung dengan `const tax = subtotal * 0.10` sebelum diskon dikurangkan. Seharusnya dasar pengenaan pajak adalah nilai setelah diskon: `(subtotal - discountAmount) * 0.10`.
   - Input `discount_percent` tidak divalidasi batas bawah/atasnya, sehingga nilai `< 0` atau `> 100` dapat menghasilkan total transaksi yang tidak wajar.

### B. Temuan *Code Smell* (Target *Perfective / Refactoring*)

| No | Jenis *Code Smell* | Lokasi File | Deskripsi Gejala pada Kode Baseline | Rencana *Refactoring* (MR-05) |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Duplicate Code** | `src/app.js` dan `src/routes/transactions.js` | Fungsi utilitas `formatRupiah(amount)` didefinisikan berulang dengan implementasi identik di lebih dari satu file. | *Extract Utility Module* ke `src/utils/formatter.js` dan impor ulang dari satu sumber tunggal. |
| 2 | **Long Method** | `src/routes/transactions.js` (`POST /transactions`) | Satu fungsi *route handler* menangani seluruh tanggung jawab sekaligus: parsing `req.body`, pencocokan produk dengan *nested loop*, kalkulasi diskon/pajak, format nomor nota, hingga 3 lapis *callback* SQLite bersarang. | *Extract Method / Service* ke `src/services/transactionService.js` (memisahkan validasi, kalkulasi, dan generator invoice) agar modular dan dapat diuji lewat *unit test*. |
| 3 | **Loose Equality & Manual Lookup** | `src/routes/transactions.js` | Penggunaan operator `==` dan `!=` (`parsedQty != 0`, `selectedItems.length == 0`, `allProducts[j].id == sel.productId`, `completed == orderItems.length`) serta pencarian produk dengan *nested loop* `O(n*m)`. | Mengganti seluruh perbandingan ke *strict equality* (`===` / `!==`) dan memanfaatkan `Map` untuk pencocokan produk `O(1)`. |

### C. Temuan Keterbatasan Lingkungan & Fungsional (Target *Adaptive* & *Perfective*)

1. **Konfigurasi Statis (`src/app.js`, `src/db.js`)**: Aplikasi belum membaca file `.env` menggunakan `dotenv`, dan `src/db.js` masih terikat langsung pada berkas SQLite lokal tanpa lapisan konfigurasi driver basis data.
2. **Keluaran Data Terbatas (`src/views/history.ejs`)**: Riwayat transaksi hanya tampil di HTML tanpa opsi ekspor ke berkas CSV untuk kebutuhan rekap eksternal.
3. **Navigasi Data Belum Tersaring (`src/routes/products.js`, `src/routes/transactions.js`)**: Belum ada parameter *query* pencarian maupun filter kategori/tanggal pada daftar produk, kasir, dan riwayat transaksi.

---

## 4. Matriks Change Impact Analysis

Matriks berikut memetakan seluruh komponen dan berkas yang terdampak langsung maupun tidak langsung untuk setiap *Modification Request* beserta tingkat risikonya:

| ID | File Dimodifikasi | File Baru | Dampak Tidak Langsung / Ketergantungan | Tingkat Risiko | Strategi Pengujian |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **MR-01** | `src/routes/transactions.js`, `src/views/cashier.ejs` | — | Tabel `products` (kolom `stock`), tampilan pesan error di `cashier.ejs` | **Tinggi** | *Integration test* (`POST /transactions` dengan `qty <= 0` dan `qty > stock`) + cek stok tidak berubah |
| **MR-02** | `src/routes/transactions.js`, `src/views/cashier.ejs`, `src/views/receipt.ejs` | — | Nilai `tax` & `total` pada tabel `transactions`, tampilan ringkasan di `dashboard.ejs` & `history.ejs` | **Tinggi** | *Unit & integration test* perhitungan diskon `0%`, `10%`, `100%`, serta penolakan `< 0%` / `> 100%` |
| **MR-03** | `package.json`, `.gitignore`, `src/app.js`, `src/db.js` | `.env.example` | Seluruh *route* yang mengimpor `{ db }` dari `src/db.js` serta skrip pengujian otomatis | **Tinggi** | *Smoke test* boot aplikasi dengan default SQLite & pengujian variabel `.env` (`PORT`, `DB_PATH`, `DB_CLIENT`) |
| **MR-04** | `src/routes/transactions.js`, `src/views/history.ejs` | — | Urutan pendaftaran *route* Express (`/transactions/export/csv` harus berada **sebelum** `/transactions/:id` agar tidak tertangkap sebagai parameter `:id`) | **Sedang** | *Integration test* header `Content-Type: text/csv`, `Content-Disposition`, dan validasi baris isi CSV |
| **MR-05** | `src/app.js`, `src/routes/transactions.js` | `src/utils/formatter.js`, `src/services/transactionService.js` | Seluruh halaman EJS yang memakai helper `formatRupiah` dan alur transaksi | **Sedang** | *Behavior preservation*: seluruh *unit test* & *regression test* dari MR-01 s.d. MR-03 wajib tetap 100% *pass* |
| **MR-06** | `src/routes/products.js`, `src/routes/transactions.js`, `src/views/products.ejs`, `src/views/cashier.ejs`, `src/views/history.ejs` | — | Sinkronisasi *query string* filter tanggal antara tampilan `history.ejs` dan tautan ekspor CSV (MR-04) | **Rendah** | *Integration test* parameter query (`q`, `category`, `start_date`, `end_date`) + uji manual UI |

---

## 5. Rencana Urutan Eksekusi Estafet & Mitigasi Risiko

Untuk menghindari *merge conflict* dan menjaga reliabilitas serta *maintainability* sistem selama evolusi, eksekusi perubahan dilakukan secara berurutan (estafet) dengan prinsip *refactoring* dan pengujian regresi:

1. **Tahap 3A — Analisis Dampak (`docs/impact-analysis`)** oleh Haekal: Mengunci dokumen ini sebelum perubahan kode dimulai.
2. **Tahap 3B — Setup Pengujian Otomatis Baseline (`test/baseline-automated-suite`)** oleh Andhika: Memasang Jest + Supertest untuk merekam kondisi *baseline* dan menyiapkan jaring pengaman *regression testing*.
3. **Estafet 1 — MR-01 & MR-02 (`fix/mr-01-02-transaction-logic`)** oleh Roy: Memperbaiki logika transaksi & stok terlebih dahulu sebelum arsitektur diubah.
4. **Estafet 2 — MR-03 (`feat/mr-03-db-env-adapter`)** oleh Fikri: Menerapkan `.env` dan adapter DB sehingga semua modul selanjutnya memakai fondasi konfigurasi yang sama.
5. **Estafet 3 — MR-05 (`refactor/mr-05-modular-service`)** oleh Haekal: Menjalankan 6 langkah *refactoring* (*identify*, *determine*, *preserve behavior*, *apply*, *evaluate impact*, *maintain consistency*) **sebelum** MR-04 dan MR-06 agar fitur baru langsung memakai utilitas dan layanan yang modular.
6. **Estafet 4 — MR-04 & MR-06 (`feat/mr-04-export-csv`, `feat/mr-06-search-filter`)** oleh Azmii: Membangun ekspor CSV dan pencarian/filter di atas struktur kode yang sudah bersih.
7. **Estafet 5 — Finalisasi QA & Uji Regresi (`test/final-regression-suite`)** oleh Andhika: Melengkapi pengujian fitur baru dan memverifikasi seluruh fitur lama tidak mengalami regresi.
8. **Rilis Final (`v2.0-maintained`)** oleh Seluruh Tim: Finalisasi artefak `docs/maintained/`, pembuatan tag rilis, dan penyusunan laporan akhir.