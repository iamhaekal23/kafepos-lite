const path = require('path');
const express = require('express');
const { initDatabase } = require('./db');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

initDatabase();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/products', productRoutes);

app.get('/', (req, res) => {
  res.redirect('/products');
});

app.listen(PORT, () => {
  console.log(`KafePOS Lite berjalan di http://localhost:${PORT}`);
});
