# Artefak Pengujian Awal — KafePOS Lite (`v1.0-baseline`)

## 1. Pendekatan Pengujian
Pengujian versi `v1.0-baseline` dilakukan secara manual (*black-box testing*) melalui peramban web terhadap seluruh kebutuhan fungsional (`FR-01` s.d. `FR-04`) serta beberapa pengujian batas (*boundary/negative test*) untuk mencatat kondisi aktual sebelum pemeliharaan.

## 2. Daftar Skenario & Hasil Pengujian `v1.0-baseline`
| ID | Fitur / Ref | Skenario Uji | Input Uji | Hasil yang Diharapkan | Hasil Aktual (`v1.0`) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Dashboard (`FR-04`) | Membuka halaman utama setelah instalasi | Akses `GET /` | Menampilkan 6 item produk, 0 transaksi, Rp 0 | Sesuai harapan | **PASS** |
| **TC-02** | Produk (`FR-01`) | Menambah produk menu baru | Kode `KOP-04`, Americano, Kopi, 20000, stok 10 | Produk tersimpan dan muncul di tabel | Sesuai harapan | **PASS** |
| **TC-03** | Produk (`FR-01`) | Mengubah dan menghapus produk | Edit harga `KOP-04` jadi 21000, lalu hapus | Perubahan tersimpan lalu data terhapus | Sesuai harapan | **PASS** |
| **TC-04** | Kasir (`FR-02`) | Transaksi normal tanpa diskon | 2x Espresso (@18.000), diskon 0% | Subtotal 36.000, Pajak 3.600, Total 39.600, stok berkurang 2 | Sesuai harapan | **PASS** |
| **TC-05** | Riwayat (`FR-03`) | Membuka daftar riwayat dan detail struk | Akses `GET /transactions` & klik Detail | Menampilkan nota dan rincian item yang dibeli | Sesuai harapan | **PASS** |
| **TC-06** | Kasir (`FR-02`) | Transaksi dengan diskon (uji aturan pajak & batas diskon) | 2x Espresso (36.000), diskon 10%; serta uji diskon 150% | Pajak 10% dihitung setelah diskon (3.240, total 35.640); diskon >100% ditolak | Pajak dihitung dari subtotal sebelum diskon (3.600, total 36.000); diskon 150% tetap diproses menjadi total negatif | **DEFECT** *(Target MR-01)* |
| **TC-07** | Kasir (`FR-02`) | Pembelian melebihi stok tersedia | Beli 50x Matcha Latte (stok tersedia 15) | Transaksi ditolak dengan pesan stok tidak mencukupi | Transaksi tetap tersimpan dan stok menjadi `-35` | **DEFECT** *(Target MR-02)* |

## 3. Catatan Kondisi Kode Awal (`v1.0-baseline`)
- Belum tersedia skrip *automated testing* (unit/integration test).
- Teridentifikasi indikasi *code smell* awal berupa *Duplicate Code* (`formatRupiah` di 3 file) dan *Long Method* pada handler `POST /transactions` di `src/routes/transactions.js` yang akan dianalisis lebih lanjut menggunakan kakas statis (PMD/CPD) pada tahap pemeliharaan.
