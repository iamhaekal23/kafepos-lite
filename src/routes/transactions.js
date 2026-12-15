const express = require('express');
const router = express.Router();
const { db } = require('../db');

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

router.get('/cashier', (req, res) => {
  db.all('SELECT * FROM products ORDER BY category ASC, name ASC', [], (err, rows) => {
    if (err) {
      console.error('Error mengambil data produk:', err.message);
      return res.status(500).send('Terjadi kesalahan saat memuat halaman kasir.');
    }
    res.render('cashier', {
      products: rows,
      error: req.query.error || null,
      success: req.query.success || null,
      formatRupiah
    });
  });
});

router.post('/transactions', (req, res) => {
  const productIds = Array.isArray(req.body.product_id)
    ? req.body.product_id
    : req.body.product_id ? [req.body.product_id] : [];
  const qtys = Array.isArray(req.body.qty)
    ? req.body.qty
    : req.body.qty ? [req.body.qty] : [];

  const selectedItems = [];
  for (let i = 0; i < productIds.length; i++) {
    const parsedQty = parseInt(qtys[i], 10);
    if (!isNaN(parsedQty) && parsedQty != 0) {
      selectedItems.push({
        productId: parseInt(productIds[i], 10),
        qty: parsedQty
      });
    }
  }

  if (selectedItems.length == 0) {
    return res.redirect('/cashier?error=' + encodeURIComponent('Pilih minimal satu menu dengan jumlah beli.'));
  }

  db.all('SELECT * FROM products', [], (err, allProducts) => {
    if (err) {
      console.error('Error membaca tabel produk:', err.message);
      return res.status(500).send('Gagal memproses transaksi.');
    }

    const orderItems = [];
    let subtotal = 0;

    for (let i = 0; i < selectedItems.length; i++) {
      const sel = selectedItems[i];
      let matchedProduct = null;
      for (let j = 0; j < allProducts.length; j++) {
        if (allProducts[j].id == sel.productId) {
          matchedProduct = allProducts[j];
          break;
        }
      }

      if (matchedProduct) {
        const lineTotal = matchedProduct.price * sel.qty;
        subtotal += lineTotal;
        orderItems.push({
          productId: matchedProduct.id,
          qty: sel.qty,
          unitPrice: matchedProduct.price,
          lineTotal: lineTotal
        });
      }
    }

    if (orderItems.length == 0) {
      return res.redirect('/cashier?error=' + encodeURIComponent('Produk yang dipilih tidak valid.'));
    }

    const discountPercent = parseFloat(req.body.discount_percent) || 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const tax = subtotal * 0.10;
    const total = subtotal - discountAmount + tax;

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const timePart = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const invoiceNo = `INV-${datePart}-${timePart}`;
    const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    db.run(
      'INSERT INTO transactions (invoice_no, created_at, subtotal, discount_percent, tax, total) VALUES (?, ?, ?, ?, ?, ?)',
      [invoiceNo, createdAt, subtotal, discountPercent, tax, total],
      function (trxErr) {
        if (trxErr) {
          console.error('Error menyimpan transaksi:', trxErr.message);
          return res.redirect('/cashier?error=' + encodeURIComponent('Gagal menyimpan transaksi.'));
        }

        const transactionId = this.lastID;
        let completed = 0;

        for (let i = 0; i < orderItems.length; i++) {
          const item = orderItems[i];
          db.run(
            'INSERT INTO transaction_items (transaction_id, product_id, qty, unit_price, line_total) VALUES (?, ?, ?, ?, ?)',
            [transactionId, item.productId, item.qty, item.unitPrice, item.lineTotal],
            function (itemErr) {
              if (itemErr) {
                console.error('Error menyimpan detail item:', itemErr.message);
              }
              db.run(
                'UPDATE products SET stock = stock - ? WHERE id = ?',
                [item.qty, item.productId],
                function (stockErr) {
                  if (stockErr) {
                    console.error('Error mengurangi stok:', stockErr.message);
                  }
                  completed += 1;
                  if (completed == orderItems.length) {
                    res.redirect('/transactions/' + transactionId);
                  }
                }
              );
            }
          );
        }
      }
    );
  });
});

router.get('/transactions', (req, res) => {
  db.all('SELECT * FROM transactions ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      console.error('Error mengambil riwayat transaksi:', err.message);
      return res.status(500).send('Terjadi kesalahan saat memuat riwayat transaksi.');
    }
    res.render('history', {
      transactions: rows,
      formatRupiah
    });
  });
});

router.get('/transactions/:id', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM transactions WHERE id = ?', [id], (err, trx) => {
    if (err) {
      console.error('Error mengambil transaksi:', err.message);
      return res.status(500).send('Terjadi kesalahan saat mengambil detail transaksi.');
    }
    if (!trx) {
      return res.status(404).send('Transaksi tidak ditemukan.');
    }

    const queryItems = `
      SELECT ti.*,
             COALESCE(p.name, 'Produk Dihapus') AS product_name,
             COALESCE(p.code, '-') AS product_code
      FROM transaction_items ti
      LEFT JOIN products p ON ti.product_id = p.id
      WHERE ti.transaction_id = ?
    `;

    db.all(queryItems, [id], (itemErr, items) => {
      if (itemErr) {
        console.error('Error mengambil item transaksi:', itemErr.message);
        return res.status(500).send('Terjadi kesalahan saat memuat rincian struk.');
      }
      res.render('receipt', {
        transaction: trx,
        items,
        formatRupiah
      });
    });
  });
});

module.exports = router;
