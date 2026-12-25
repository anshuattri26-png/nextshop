// NextShop API server (Express + SQLite). In production it also serves the React build.
const express = require('express');
const session = require('express-session');
const path = require('path');
const { db } = require('./db');
require('./images').syncImages();

const app = express();
app.use(express.json());
app.use(session({ secret: 'nextshop-demo-secret', resave: false, saveUninitialized: true, cookie: { maxAge: 7 * 24 * 3600 * 1000 } }));

app.use((req, res, next) => {
  db.prepare('INSERT OR IGNORE INTO sessions(id,user_id) VALUES(?,?)').run(req.sessionID, req.session.userId || null);
  next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/products'));
app.use('/api', require('./routes/shopping'));
app.use('/api/recommend', require('./routes/recommend'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

const dist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`NextShop running on http://localhost:${PORT}`));
