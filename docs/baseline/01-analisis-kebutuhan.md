# Artefak Analisis Kebutuhan — KafePOS Lite (`v1.0-baseline`)

## 1. Deskripsi Software Baseline
**KafePOS Lite (`v1.0-baseline`)** adalah aplikasi kasir (*Point of Sale*) dan manajemen inventaris sederhana berbasis web untuk UMKM/kafe. Aplikasi ini dibangun menggunakan Node.js, Express.js, EJS, dan basis data lokal SQLite. Karena berinteraksi langsung dengan aktivitas operasional kasir di dunia nyata, sistem ini tergolong **Program Tipe-E** yang akan terus berevolusi mengikuti kebutuhan bisnis dan lingkungan eksekusi.

## 2. Identifikasi Aktor
| Aktor | Deskripsi |
| :--- | :--- |
| **Kasir / Operator** | Pengguna tunggal yang mengelola katalog produk, memproses transaksi penjualan, serta memantau riwayat dan ringkasan omzet harian. |

## 3. Kebutuhan Fungsional (`v1.0-baseline`)
| ID | Nama Kebutuhan | Deskripsi |
| :--- | :--- | :--- |
| **FR-01** | Manajemen Produk & Stok | Kasir dapat menampilkan, menambah, mengubah, dan menghapus data produk (kode, nama, kategori, harga, stok). |
| **FR-02** | Pencatatan Transaksi Kasir | Kasir dapat memilih satu atau lebih produk beserta kuantitas, menerapkan diskon persentase (opsional), melihat subtotal/pajak/total, lalu menyimpan transaksi dan mengurangi stok. |
| **FR-03** | Riwayat & Detail Transaksi | Kasir dapat melihat daftar transaksi yang tersimpan serta membuka rincian struk per nomor nota (`invoice_no`). |
| **FR-04** | Ringkasan Operasional Harian | Sistem menampilkan jumlah menu terdaftar, jumlah transaksi hari ini, total omzet hari ini, dan 5 transaksi terakhir pada halaman Dashboard. |

## 4. Kebutuhan Non-Fungsional (`v1.0-baseline`)
| ID | Kategori | Deskripsi |
| :--- | :--- | :--- |
| **NFR-01** | Platform | Berjalan lokal pada runtime Node.js melalui peramban web modern (`http://localhost:3000`). |
| **NFR-02** | Penyimpanan Data | Menggunakan file basis data lokal SQLite (`data/kafepos.db`) untuk operasional *single-user*. |
| **NFR-03** | Antarmuka | Menggunakan *server-side rendering* (EJS) dengan navigasi konsisten antar halaman utama. |

## 5. Diagram Use Case (`v1.0-baseline`)
```plantuml
@startuml
left to right direction
actor "Kasir / Operator" as Kasir

rectangle "KafePOS Lite v1.0-baseline" {
  usecase "UC-01: Kelola Data Produk & Stok" as UC1
  usecase "UC-02: Proses Transaksi Penjualan" as UC2
  usecase "UC-03: Lihat Riwayat & Detail Transaksi" as UC3
  usecase "UC-04: Lihat Ringkasan Penjualan" as UC4
}

Kasir --> UC1
Kasir --> UC2
Kasir --> UC3
Kasir --> UC4
@enduml
```
