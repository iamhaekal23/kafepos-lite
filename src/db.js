const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'kafepos.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Gagal membuka database SQLite:', err.message);
  } else {
    console.log('Terhubung ke database SQLite:', dbPath);
  }
});

function initDatabase() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_no TEXT UNIQUE NOT NULL,
        created_at TEXT NOT NULL,
        subtotal REAL NOT NULL,
        discount_percent REAL NOT NULL DEFAULT 0,
        tax REAL NOT NULL DEFAULT 0,
        total REAL NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS transaction_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        qty INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        line_total REAL NOT NULL,
        FOREIGN KEY (transaction_id) REFERENCES transactions(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
      )
    `);

    db.get('SELECT COUNT(*) AS count FROM products', (err, row) => {
      if (err) {
        console.error('Gagal mengecek data produk:', err.message);
        return;
      }

      if (row && row.count === 0) {
        const seedProducts = [
          ['KOP-01', 'Espresso', 'Kopi', 18000, 30],
          ['KOP-02', 'Kopi Susu Aren', 'Kopi', 22000, 25],
          ['KOP-03', 'Caffe Latte', 'Kopi', 25000, 20],
          ['NON-01', 'Matcha Latte', 'Non-Kopi', 24000, 15],
          ['SNK-01', 'Croissant Butter', 'Makanan', 20000, 12],
          ['SNK-02', 'Kentang Goreng', 'Makanan', 18000, 18]
        ];

        const stmt = db.prepare(
          'INSERT INTO products (code, name, category, price, stock) VALUES (?, ?, ?, ?, ?)'
        );
        seedProducts.forEach((item) => stmt.run(item));
        stmt.finalize(() => {
          console.log('Seed data awal (6 produk) berhasil dimasukkan.');
        });
      }
    });
  });
}

module.exports = { db, initDatabase };
