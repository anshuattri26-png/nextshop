// Downloads real product photos from dummyjson.com and links them to our products.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'client', 'public', 'products');
fs.mkdirSync(OUT, { recursive: true });

// our product id : [dummyjson categories, title pattern, use any image of that category if no match]
const MAP = {
  1: [['laptops'], /macbook|dell|asus/i, true],
  2: [['smartphones'], /iphone 13|samsung|oppo f19/i, true],
  7: [['mobile-accessories'], /airpods|beats/i, false],
  8: [['mobile-accessories'], /watch series/i, false],
  9: [['mobile-accessories'], /homepod/i, false],
  10: [['mobile-accessories'], /battery pack/i, false],
  11: [['womens-bags'], /handbag|leather bag/i, true],
  12: [['womens-bags'], /backpack/i, false],
  13: [['sunglasses'], null, true],
  15: [['mens-watches'], /rolex|longines/i, true],
  16: [['mens-shirts'], /short sleeve|tshirt/i, true],
  17: [['tops', 'mens-shirts'], /plaid/i, true],
  18: [['mens-shoes'], /sneakers/i, true],
  19: [['mens-shirts'], /check shirt/i, true],
  20: [['kitchen-accessories'], /microwave|electric stove/i, false],
  21: [['kitchen-accessories'], /blender/i, false],
  22: [['kitchen-accessories'], /cup|mug/i, false],
  23: [['kitchen-accessories'], /silver pot|wok|\bpan\b/i, false],
  25: [['skin-care'], null, true],
  26: [['skin-care'], /lotion/i, true],
  27: [['fragrances'], null, true],
  28: [['beauty'], /palette|mascara/i, true],
  29: [['sports-accessories'], /yoga|mat/i, false],
  30: [['mens-shoes'], /nike|puma/i, true],
  32: [['kitchen-accessories', 'sports-accessories'], /bottle|glass|flask/i, false],
};

(async () => {
  const res = await fetch('https://dummyjson.com/products?limit=0&select=title,category,thumbnail');
  const { products } = await res.json();
  const db = new DatabaseSync(path.join(__dirname, 'nextshop.db'));
  const used = new Set();
  const got = {};

  for (const [id, [cats, re, any]] of Object.entries(MAP)) {
    const pool = products.filter((p) => cats.includes(p.category) && !used.has(p.id));
    const pick = (re && pool.find((p) => re.test(p.title))) || (any ? pool[0] : null);
    if (!pick) { console.log('no image for product', id); continue; }
    try {
      const r = await fetch(pick.thumbnail);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const ext = path.extname(new URL(pick.thumbnail).pathname) || '.webp';
      const file = id + ext;
      fs.writeFileSync(path.join(OUT, file), Buffer.from(await r.arrayBuffer()));
      db.prepare('UPDATE products SET image=? WHERE id=?').run('/products/' + file, Number(id));
      used.add(pick.id);
      got[id] = '/products/' + file;
      console.log('product', id, '<-', pick.title);
    } catch (e) { console.log('failed product', id, e.message); }
  }

  const catMap = { Electronics: 1, Fashion: 18, 'Home & Kitchen': 23, Beauty: 27, Sports: 30, Accessories: 15 };
  for (const [name, pid] of Object.entries(catMap))
    if (got[pid]) db.prepare('UPDATE categories SET image=? WHERE name=?').run(got[pid], name);
  console.log('Done. Downloaded', Object.keys(got).length, 'images.');
})();
