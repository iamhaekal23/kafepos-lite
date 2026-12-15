# Artefak Perancangan Sistem — KafePOS Lite (`v1.0-baseline`)

## 1. Arsitektur Perangkat Lunak (`v1.0-baseline`)
Versi awal menggunakan arsitektur **monolitik sederhana (*route-centric*)**. Modul *route* Express secara langsung menangani *parsing* input, logika kalkulasi bisnis, dan kueri SQL ke basis data SQLite.

```text
[ Browser (Kasir) ]
        │ HTTP Request / HTML Response
        ▼
[ Express Server (src/app.js) ]
   ├── [ Views (src/views/*.ejs) ]        <-- Template HTML
   ├── [ src/routes/products.js ]         <-- CRUD Produk + Query SQLite
   └── [ src/routes/transactions.js ]     <-- Kasir, Kalkulasi, Riwayat + Query SQLite
        │
        ▼
[ SQLite Connector (src/db.js) ] ──► [ data/kafepos.db ]
```

## 2. Struktur Modul & Pemetaan Endpoint
| Method | Endpoint | Modul | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | `src/app.js` | Dashboard ringkasan harian & 5 transaksi terakhir. |
| `GET` | `/products` | `src/routes/products.js` | Daftar produk dan form tambah produk. |
| `POST` | `/products` | `src/routes/products.js` | Simpan produk baru. |
| `GET` | `/products/:id/edit` | `src/routes/products.js` | Form ubah data produk. |
| `POST` | `/products/:id/update` | `src/routes/products.js` | Simpan perubahan data produk. |
| `POST` | `/products/:id/delete` | `src/routes/products.js` | Hapus produk. |
| `GET` | `/cashier` | `src/routes/transactions.js` | Halaman kasir & pilihan produk. |
| `POST` | `/transactions` | `src/routes/transactions.js` | Hitung total, simpan nota, dan kurangi stok. |
| `GET` | `/transactions` | `src/routes/transactions.js` | Daftar riwayat transaksi. |
| `GET` | `/transactions/:id` | `src/routes/transactions.js` | Detail struk transaksi. |

## 3. Rancangan Basis Data (ERD SQLite `v1.0`)
```plantuml
@startuml
entity "products" {
  * id : INTEGER <<PK>>
  --
  * code : TEXT <<UNIQUE>>
  * name : TEXT
  * category : TEXT
  * price : REAL
  * stock : INTEGER
}

entity "transactions" {
  * id : INTEGER <<PK>>
  --
  * invoice_no : TEXT <<UNIQUE>>
  * created_at : TEXT
  * subtotal : REAL
  * discount_percent : REAL
  * tax : REAL
  * total : REAL
}

entity "transaction_items" {
  * id : INTEGER <<PK>>
  --
  * transaction_id : INTEGER <<FK>>
  * product_id : INTEGER <<FK>>
  * qty : INTEGER
  * unit_price : REAL
  * line_total : REAL
}

transactions ||--|{ transaction_items : "memiliki"
products ||--o{ transaction_items : "tercatat pada"
@enduml
```

## 4. Ringkasan Skema Tabel
1. **`products`**: Menyimpan katalog menu kafe (6 *seed data* awal: `KOP-01` s.d. `SNK-02`).
2. **`transactions`**: Menyimpan *header* nota transaksi (`invoice_no`, `created_at`, `subtotal`, `discount_percent`, `tax`, `total`).
3. **`transaction_items`**: Menyimpan rincian item per transaksi beserta *snapshot* harga satuan (`unit_price`) dan `line_total`.

## 5. Keterbatasan Desain Awal (`v1.0-baseline`)
- *Coupling* tinggi antara lapisan HTTP *route*, logika bisnis, dan akses basis data SQLite.
- Fungsi utilitas (`formatRupiah`) dan pola *error handling* terduplikasi di beberapa file (`app.js`, `products.js`, `transactions.js`).
- Belum mendukung penyimpanan terpusat (*client-server* seperti MySQL) dan belum memiliki fitur ekspor data laporan.
