const fs = require('fs');
const path = require('path');
const { db } = require('./db');

const DIR = path.join(__dirname, '..', 'client', 'public', 'products');
const CATS = { Electronics: 1, Fashion: 18, 'Home & Kitchen': 23, Beauty: 27, Sports: 30, Accessories: 15 };

// Links /products/<id>.<ext> photo files to products and categories at start-up.
function syncImages() {
  if (!fs.existsSync(DIR)) return;
  const files = fs.readdirSync(DIR);
  const find = (id) => files.find((f) => f.split('.')[0] === String(id));
  const upP = db.prepare('UPDATE products SET image=? WHERE id=?');
  db.prepare('SELECT id FROM products').all().forEach((p) => { const f = find(p.id); if (f) upP.run('/products/' + f, p.id); });
  const upC = db.prepare('UPDATE categories SET image=? WHERE name=?');
  Object.entries(CATS).forEach(([n, pid]) => { const f = find(pid); if (f) upC.run('/products/' + f, n); });
}
module.exports = { syncImages };
