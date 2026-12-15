const path = require('path');
const express = require('express');
const { db, initDatabase } = require('./db');
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');

const app = express();
const PORT = process.env.PORT || 3000;

initDatabase();

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const todayPrefix = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}%`;

  db.get('SELECT COUNT(*) AS totalProducts FROM products', [], (err1, prodRow) => {
    if (err1) {
      console.error('Error dashboard produk:', err1.message);
      return res.status(500).send('Gagal memuat dashboard.');
    }

    db.get(
      'SELECT COUNT(*) AS todayTransactions, COALESCE(SUM(total), 0) AS todayRevenue FROM transactions WHERE created_at LIKE ?',
      [todayPrefix],
      (err2, trxSummary) => {
        if (err2) {
          console.error('Error dashboard ringkasan:', err2.message);
          return res.status(500).send('Gagal memuat dashboard.');
        }

        db.all('SELECT * FROM transactions ORDER BY id DESC LIMIT 5', [], (err3, recentTransactions) => {
          if (err3) {
            console.error('Error dashboard riwayat:', err3.message);
            return res.status(500).send('Gagal memuat dashboard.');
          }

          res.render('dashboard', {
            totalProducts: prodRow ? prodRow.totalProducts : 0,
            todayTransactions: trxSummary ? trxSummary.todayTransactions : 0,
            todayRevenue: trxSummary ? trxSummary.todayRevenue : 0,
            recentTransactions,
            formatRupiah
          });
        });
      }
    );
  });
});

app.use('/products', productRoutes);
app.use('/', transactionRoutes);

app.listen(PORT, () => {
  console.log(`KafePOS Lite berjalan di http://localhost:${PORT}`);
});
