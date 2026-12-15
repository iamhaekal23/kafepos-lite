const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/', (req, res) => {
  res.send('KafePOS Lite v1.0-baseline server berjalan.');
});

app.listen(PORT, () => {
  console.log(`KafePOS Lite berjalan di http://localhost:${PORT}`);
});
