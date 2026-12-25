const router = require('express').Router();
const { db, PRODUCT_SQL } = require('../db');

router.get('/categories', (req, res) => res.json(db.prepare('SELECT * FROM categories ORDER BY id').all()));

router.get('/products', (req, res) => {
  const { search = '', category = '', sort = '' } = req.query;
  let sql = PRODUCT_SQL + ' WHERE 1=1'; const params = [];
  if (search) { sql += ' AND (p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)'; params.push(...Array(3).fill(`%${search}%`)); }
  if (category) { sql += ' AND c.name = ?'; params.push(category); }
  const order = { price_asc: 'p.price ASC', price_desc: 'p.price DESC', rating: 'p.rating DESC' }[sort] || 'p.id ASC';
  res.json(db.prepare(sql + ' ORDER BY ' + order).all(...params));
});

router.get('/products/:id', (req, res) => {
  const p = db.prepare(PRODUCT_SQL + ' WHERE p.id=?').get(req.params.id);
  p ? res.json(p) : res.status(404).json({ error: 'Product not found.' });
});

module.exports = router;
