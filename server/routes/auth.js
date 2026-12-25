const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { mergeGuestData } = require('../utils');

const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || name.trim().length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (!emailOk(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email.toLowerCase())) return res.status(409).json({ error: 'This email is already registered.' });
  const hash = bcrypt.hashSync(password, 10); // never store plain passwords
  const id = db.prepare('INSERT INTO users(name,email,password_hash) VALUES(?,?,?)').run(name.trim(), email.toLowerCase(), hash).lastInsertRowid;
  req.session.userId = id;
  mergeGuestData(id, req.sessionID);
  res.json({ user: { id, name: name.trim(), email: email.toLowerCase() } });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.prepare('SELECT * FROM users WHERE email=?').get((email || '').toLowerCase());
  if (!u || !bcrypt.compareSync(password || '', u.password_hash)) return res.status(401).json({ error: 'Invalid email or password.' });
  req.session.userId = u.id;
  mergeGuestData(u.id, req.sessionID);
  res.json({ user: { id: u.id, name: u.name, email: u.email } });
});

router.post('/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

router.get('/me', (req, res) => {
  const u = req.session.userId && db.prepare('SELECT id,name,email,created_at FROM users WHERE id=?').get(req.session.userId);
  res.json({ user: u || null });
});

module.exports = router;
