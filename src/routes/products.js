const express = require('express');
const router = express.Router();
const { db } = require('../db');

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

router.get('/', (req, res) => {
  db.all('SELECT * FROM products ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      console.error('Error mengambil data produk:', err.message);
      return res.status(500).send('Terjadi kesalahan saat mengambil data produk.');
    }
    res.render('products', {
      products: rows,
      error: req.query.error || null,
      success: req.query.success || null,
      formatRupiah
    });
  });
});

router.post('/', (req, res) => {
  const { code, name, category, price, stock } = req.body;
  const parsedPrice = parseFloat(price);
  const parsedStock = parseInt(stock, 10);

  db.run(
    'INSERT INTO products (code, name, category, price, stock) VALUES (?, ?, ?, ?, ?)',
    [code.trim(), name.trim(), category, parsedPrice, parsedStock],
    function (err) {
      if (err) {
        console.error('Error menambah produk:', err.message);
        return res.redirect('/products?error=' + encodeURIComponent('Gagal menambah produk: kode mungkin sudah digunakan.'));
      }
      res.redirect('/products?success=' + encodeURIComponent('Produk baru berhasil ditambahkan.'));
    }
  );
});

router.get('/:id/edit', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error mengambil detail produk:', err.message);
      return res.status(500).send('Terjadi kesalahan saat mengambil data produk.');
    }
    if (!row) {
      return res.redirect('/products?error=' + encodeURIComponent('Produk tidak ditemukan.'));
    }
    res.render('product-edit', { product: row });
  });
});

router.post('/:id/update', (req, res) => {
  const id = req.params.id;
  const { code, name, category, price, stock } = req.body;
  const parsedPrice = parseFloat(price);
  const parsedStock = parseInt(stock, 10);

  db.run(
    'UPDATE products SET code = ?, name = ?, category = ?, price = ?, stock = ? WHERE id = ?',
    [code.trim(), name.trim(), category, parsedPrice, parsedStock, id],
    function (err) {
      if (err) {
        console.error('Error memperbarui produk:', err.message);
        return res.redirect('/products?error=' + encodeURIComponent('Gagal memperbarui produk.'));
      }
      res.redirect('/products?success=' + encodeURIComponent('Data produk berhasil diperbarui.'));
    }
  );
});

router.post('/:id/delete', (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM products WHERE id = ?', [id], function (err) {
    if (err) {
      console.error('Error menghapus produk:', err.message);
      return res.redirect('/products?error=' + encodeURIComponent('Gagal menghapus produk.'));
    }
    res.redirect('/products?success=' + encodeURIComponent('Produk berhasil dihapus.'));
  });
});

module.exports = router;
