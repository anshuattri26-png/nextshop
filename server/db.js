// Database configuration: creates the SQLite file, tables and seed data on start-up.
const Database = require('./sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, 'nextshop.db'));
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL, image TEXT);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT, price INTEGER NOT NULL,
  mrp INTEGER NOT NULL, category_id INTEGER NOT NULL REFERENCES categories(id),
  rating REAL DEFAULT 4, stock INTEGER DEFAULT 20, image TEXT);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), started_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS user_interactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL REFERENCES sessions(id),
  user_id INTEGER REFERENCES users(id), product_id INTEGER NOT NULL REFERENCES products(id),
  product_name TEXT, interaction_type TEXT NOT NULL, timestamp TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_inter_session ON user_interactions(session_id, timestamp);
CREATE TABLE IF NOT EXISTS cart (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), session_id TEXT,
  product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS wishlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER REFERENCES users(id), session_id TEXT,
  product_id INTEGER NOT NULL REFERENCES products(id), created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), name TEXT, email TEXT, phone TEXT,
  address TEXT, city TEXT, state TEXT, pin TEXT, total INTEGER, status TEXT DEFAULT 'Processing',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL REFERENCES orders(id),
  product_id INTEGER REFERENCES products(id), name TEXT, price INTEGER, quantity INTEGER, image TEXT);
CREATE TABLE IF NOT EXISTS support_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, subject TEXT, message TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);
`);

// Reusable SELECT that returns a product together with its category name
const PRODUCT_SQL = `SELECT p.*, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id`;

// [name, category, price, mrp, rating, image keywords, description]
const PRODUCTS = [
  ['UltraBook 14 Laptop','Electronics',54999,64999,4.5,'laptop','14-inch FHD laptop with Intel i5, 16GB RAM and 512GB SSD. Light, fast and perfect for students.'],
  ['Nova 5G Smartphone','Electronics',18999,22999,4.4,'smartphone','6.6-inch AMOLED display, 50MP camera and 5000mAh battery.'],
  ['Wireless Optical Mouse','Electronics',599,999,4.3,'computer,mouse','Silent-click wireless mouse with 2.4GHz receiver and long battery life.'],
  ['Mechanical Keyboard','Electronics',2499,3499,4.6,'mechanical,keyboard','Compact RGB mechanical keyboard with tactile blue switches.'],
  ['Aluminium Laptop Stand','Electronics',999,1599,4.2,'laptop,desk','Adjustable ergonomic aluminium stand that improves posture and airflow.'],
  ['USB-C 7-in-1 Hub','Electronics',1499,2299,4.1,'usb,adapter','HDMI, USB 3.0, SD card reader and PD charging in one hub.'],
  ['Wireless Headphones','Electronics',2999,4999,4.5,'headphones','Over-ear Bluetooth headphones with deep bass and 30-hour battery.'],
  ['FitPro Smartwatch','Electronics',3499,5999,4.3,'smartwatch','Heart-rate, SpO2 and sleep tracking with a bright AMOLED display.'],
  ['Portable Bluetooth Speaker','Electronics',1799,2999,4.4,'bluetooth,speaker','Water-resistant speaker with 12 hours of playtime.'],
  ['20000mAh Power Bank','Electronics',1699,2499,4.2,'powerbank,charger','Fast-charging power bank with dual USB output.'],
  ['Padded Laptop Bag','Accessories',1299,1999,4.3,'laptop,bag','Water-resistant 15.6-inch laptop bag with multiple compartments.'],
  ['Urban Travel Backpack','Accessories',1599,2499,4.4,'backpack','30L backpack with USB charging port and anti-theft pocket.'],
  ['Polarized Sunglasses','Accessories',999,1999,4.0,'sunglasses','UV400 polarized sunglasses with a lightweight frame.'],
  ['Genuine Leather Wallet','Accessories',799,1499,4.2,'leather,wallet','Slim bifold wallet with RFID protection.'],
  ['Classic Analog Watch','Accessories',2199,3999,4.3,'wristwatch','Stainless-steel analog watch with a minimalist dial.'],
  ['Cotton Crew T-Shirt','Fashion',499,899,4.1,'tshirt','Soft 100% cotton regular-fit t-shirt.'],
  ['Denim Jacket','Fashion',1999,3299,4.3,'denim,jacket','Classic mid-wash denim jacket with a comfortable fit.'],
  ['Casual White Sneakers','Fashion',1799,2999,4.4,'white,sneakers','Everyday sneakers with cushioned insoles.'],
  ['Slim Fit Formal Shirt','Fashion',1199,1999,4.2,'formal,shirt','Wrinkle-resistant slim fit shirt for office wear.'],
  ['Digital Air Fryer 4L','Home & Kitchen',4999,7999,4.5,'air,fryer','Cook crispy food with 90% less oil using rapid air technology.'],
  ['Mixer Grinder 750W','Home & Kitchen',3299,4999,4.3,'mixer,grinder,kitchen','Three stainless-steel jars for grinding and blending.'],
  ['Automatic Coffee Maker','Home & Kitchen',3999,5999,4.4,'coffee,maker','Brew fresh coffee at home with a programmable timer.'],
  ['Non-Stick Cookware Set','Home & Kitchen',2499,3999,4.2,'cookware,pan','5-piece induction-friendly non-stick cookware set.'],
  ['Cordless Vacuum Cleaner','Home & Kitchen',6499,9999,4.1,'vacuum,cleaner','Lightweight cordless vacuum with strong suction.'],
  ['Vitamin C Face Serum','Beauty',649,999,4.3,'face,serum,skincare','Brightening serum with 10% Vitamin C and hyaluronic acid.'],
  ['Hydrating Moisturizer','Beauty',449,699,4.2,'moisturizer,cream','Lightweight daily moisturizer for all skin types.'],
  ['Eau de Parfum 100ml','Beauty',1499,2499,4.4,'perfume,bottle','Long-lasting woody fragrance for everyday wear.'],
  ['Ionic Hair Dryer','Beauty',1199,1999,4.1,'hair,dryer','1800W hair dryer with cool-shot and ionic technology.'],
  ['Non-Slip Yoga Mat','Sports',799,1299,4.3,'yoga,mat','6mm thick eco-friendly mat with a non-slip surface.'],
  ['Pro Running Shoes','Sports',2799,4499,4.5,'running,shoes','Breathable lightweight running shoes with responsive cushioning.'],
  ['Adjustable Dumbbell Set','Sports',2999,4499,4.2,'dumbbell,gym','Adjustable 20kg dumbbell set for home workouts.'],
  ['Steel Sports Water Bottle','Sports',499,799,4.4,'sports,water,bottle','1L insulated bottle that keeps drinks cold for 24 hours.'],
];
const CATEGORY_IMAGES = {
  'Electronics':'electronics,gadgets','Fashion':'fashion,clothes','Home & Kitchen':'kitchen,appliance',
  'Beauty':'cosmetics,beauty','Sports':'sports,fitness','Accessories':'accessories,bag'};
const img = (kw, lock) => `https://loremflickr.com/600/600/${kw}?lock=${lock}`;

// Demo browsing journeys (product ids). Each one is replayed a few times as separate sessions.
const JOURNEYS = [[1,3,11,5,4],[1,11,3,6],[1,3,4,5],[1,5,3,6,7],[2,7,10,8],[2,10,7,9],[2,8,7],[7,9,10],
  [16,17,18],[16,19,18,14],[18,30,32,29],[30,32,31,29],[29,31,32],[20,21,22,23],[22,23,21],[20,23,24],
  [25,26,27,28],[26,25,28],[12,11,1,3],[8,15,13,14],[15,14,13]];

function seed() {
  if (db.prepare('SELECT COUNT(*) n FROM products').get().n > 0) return;
  const insCat = db.prepare('INSERT OR IGNORE INTO categories(name,image) VALUES(?,?)');
  Object.entries(CATEGORY_IMAGES).forEach(([n, kw], i) => insCat.run(n, img(kw, 100 + i)));
  const catId = db.prepare('SELECT id FROM categories WHERE name=?');
  const insP = db.prepare('INSERT INTO products(name,description,price,mrp,category_id,rating,image) VALUES(?,?,?,?,?,?,?)');
  PRODUCTS.forEach((p, i) => insP.run(p[0], p[6], p[2], p[3], catId.get(p[1]).id, p[4], img(p[5], i + 1)));

  // Demo account
  db.prepare('INSERT INTO users(name,email,password_hash) VALUES(?,?,?)')
    .run('Demo User', 'demo@nextshop.com', bcrypt.hashSync('demo123', 10));

  // Seeded sessions with a tiny deterministic random generator
  let s = 42; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const insS = db.prepare('INSERT INTO sessions(id) VALUES(?)');
  const insI = db.prepare(`INSERT INTO user_interactions(session_id,product_id,product_name,interaction_type,timestamp)
    VALUES(?,?,?,?,datetime('now', ?))`);
  const names = db.prepare('SELECT id,name FROM products').all().reduce((m, p) => (m[p.id] = p.name, m), {});
  let n = 0;
  db.transaction(() => {
    JOURNEYS.forEach(j => {
      for (let k = 0; k < 4; k++) {
        const id = 'seed-' + (++n); insS.run(id);
        j.forEach((pid, idx) => {
          if (idx > 1 && rnd() < 0.2) return;          // sometimes the customer skips a product
          const off = `-${Math.floor(rnd() * 20) + 1} days`;
          insI.run(id, pid, names[pid], 'view', off);
          if (rnd() < 0.25) insI.run(id, pid, names[pid], rnd() < 0.5 ? 'cart' : 'wishlist', off);
        });
      }
    });
  })();
  console.log('Database seeded: 32 products,', n, 'demo sessions');
}
seed();

module.exports = { db, PRODUCT_SQL };
