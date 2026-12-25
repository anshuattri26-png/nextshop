// Cart, wishlist, tracking, orders and support routes.
const router = require('express').Router();
const { db, PRODUCT_SQL } = require('../db');
const { owner, track } = require('../utils');

// ---------- Interaction tracking ----------
router.post('/track', (req, res) => {
  const { productId, type = 'view' } = req.body;
  if (!['view', 'cart', 'wishlist', 'purchase'].includes(type)) return res.status(400).json({ error: 'Bad type' });
  track(req, Number(productId), type) ? res.json({ ok: true, sessionId: req.sessionID }) : res.status(404).json({ error: 'Product not found' });
});

// ---------- Cart ----------
const cartItems = req => { const o = owner(req);
  return db.prepare(`SELECT p.*, c.name AS category, ct.quantity FROM cart ct JOIN products p ON p.id=ct.product_id
    JOIN categories c ON c.id=p.category_id WHERE ct.${o.col}=? ORDER BY ct.id`).all(o.val); };

router.get('/cart', (req, res) => res.json(cartItems(req)));
router.post('/cart', (req, res) => {
  const o = owner(req); const pid = Number(req.body.productId); const qty = Math.max(1, Number(req.body.quantity) || 1);
  if (!db.prepare('SELECT id FROM products WHERE id=?').get(pid)) return res.status(404).json({ error: 'Product not found.' });
  const ex = db.prepare(`SELECT id FROM cart WHERE ${o.col}=? AND product_id=?`).get(o.val, pid);
  if (ex) db.prepare('UPDATE cart SET quantity=quantity+? WHERE id=?').run(qty, ex.id);
  else db.prepare(`INSERT INTO cart(${o.col},product_id,quantity) VALUES(?,?,?)`).run(o.val, pid, qty);
  track(req, pid, 'cart');
  res.json(cartItems(req));
});
router.patch('/cart/:pid', (req, res) => { const o = owner(req);
  const q = Number(req.body.quantity);
  if (q < 1) return res.status(400).json({ error: 'Quantity must be at least 1.' });
  db.prepare(`UPDATE cart SET quantity=? WHERE ${o.col}=? AND product_id=?`).run(q, o.val, req.params.pid);
  res.json(cartItems(req)); });
router.delete('/cart/:pid', (req, res) => { const o = owner(req);
  db.prepare(`DELETE FROM cart WHERE ${o.col}=? AND product_id=?`).run(o.val, req.params.pid);
  res.json(cartItems(req)); });

// ---------- Wishlist ----------
const wishItems = req => { const o = owner(req);
  return db.prepare(`${PRODUCT_SQL} JOIN wishlist w ON w.product_id=p.id WHERE w.${o.col}=? ORDER BY w.id DESC`).all(o.val); };

router.get('/wishlist', (req, res) => res.json(wishItems(req)));
router.post('/wishlist', (req, res) => { const o = owner(req); const pid = Number(req.body.productId);
  if (!db.prepare(`SELECT id FROM wishlist WHERE ${o.col}=? AND product_id=?`).get(o.val, pid)) {
    db.prepare(`INSERT INTO wishlist(${o.col},product_id) VALUES(?,?)`).run(o.val, pid); track(req, pid, 'wishlist'); }
  res.json(wishItems(req)); });
router.delete('/wishlist/:pid', (req, res) => { const o = owner(req);
  db.prepare(`DELETE FROM wishlist WHERE ${o.col}=? AND product_id=?`).run(o.val, req.params.pid);
  res.json(wishItems(req)); });

// ---------- Orders (login required) ----------
const needLogin = (req, res, next) => req.session.userId ? next() : res.status(401).json({ error: 'Please log in first.' });

router.post('/orders', needLogin, (req, res) => {
  const f = req.body; const items = cartItems(req);
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty.' });
  for (const k of ['name', 'email', 'phone', 'address', 'city', 'state', 'pin'])
    if (!f[k] || !String(f[k]).trim()) return res.status(400).json({ error: `Please fill the ${k} field.` });
  if (!/^\d{10}$/.test(f.phone)) return res.status(400).json({ error: 'Phone number must be 10 digits.' });
  if (!/^\d{6}$/.test(f.pin)) return res.status(400).json({ error: 'PIN code must be 6 digits.' });
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const id = 'NS' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 100);
  db.transaction(() => {
    db.prepare('INSERT INTO orders(id,user_id,name,email,phone,address,city,state,pin,total) VALUES(?,?,?,?,?,?,?,?,?,?)')
      .run(id, req.session.userId, f.name, f.email, f.phone, f.address, f.city, f.state, f.pin, total);
    items.forEach(i => { db.prepare('INSERT INTO order_items(order_id,product_id,name,price,quantity,image) VALUES(?,?,?,?,?,?)')
      .run(id, i.id, i.name, i.price, i.quantity, i.image); track(req, i.id, 'purchase'); });
    db.prepare('DELETE FROM cart WHERE user_id=?').run(req.session.userId);
  })();
  res.json({ orderId: id });
});

// Demo statuses: the order moves Processing -> Shipped -> Delivered as time passes.
function withStatus(o) {
  const mins = (Date.now() - new Date(o.created_at.replace(' ', 'T') + 'Z').getTime()) / 60000;
  const status = mins > 5 ? 'Delivered' : mins > 2 ? 'Shipped' : 'Processing';
  if (status !== o.status) db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, o.id);
  return { ...o, status, items: db.prepare('SELECT * FROM order_items WHERE order_id=?').all(o.id) };
}
router.get('/orders', needLogin, (req, res) =>
  res.json(db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY created_at DESC').all(req.session.userId).map(withStatus)));
router.get('/orders/:id', needLogin, (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id=? AND user_id=?').get(req.params.id, req.session.userId);
  o ? res.json(withStatus(o)) : res.status(404).json({ error: 'Order not found.' }); });

// ---------- Support ----------
router.post('/support', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) return res.status(400).json({ error: 'All fields are required.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  db.prepare('INSERT INTO support_messages(name,email,subject,message) VALUES(?,?,?,?)').run(name, email, subject, message);
  res.json({ ok: true });
});

module.exports = router;
