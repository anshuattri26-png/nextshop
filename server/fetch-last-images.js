// Downloads photos for mouse, keyboard, laptop stand and USB hub from Wikimedia Commons.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'client', 'public', 'products');
fs.mkdirSync(OUT, { recursive: true });
const UA = { 'User-Agent': 'NextShopStudentProject/1.0 (college project)' };

// product id : candidate Commons file names (first one that works is used)
const FILES = {
  3: ['Wireless mouse.jpg', 'A black wireless computer mouse.jpg', 'Wireless computer mouse.jpg'],
  4: ['End - Keychron K8 Non-Backlight Wireless Mechanical Keyboard.jpg', 'Beautiful Mechanical Keyboard.jpg', 'Mechanical Logitech keyboard.jpg'],
  5: ['Laptop stand.jpg', 'Dell laptop on a stand in a museum.jpg'],
  6: ['USB Hub 1 2019-01-27.jpg', 'US Robotics USB 3.0 Hub (6301899812).jpg', 'USB hub Gembird.jpg'],
};

(async () => {
  const db = new DatabaseSync(path.join(__dirname, 'nextshop.db'));
  for (const [id, names] of Object.entries(FILES)) {
    let done = false;
    for (const name of names) {
      try {
        const url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(name.replace(/ /g, '_')) + '?width=600';
        const r = await fetch(url, { headers: UA, redirect: 'follow' });
        const type = r.headers.get('content-type') || '';
        if (!r.ok || !type.startsWith('image/')) throw new Error('HTTP ' + r.status + ' ' + type);
        fs.readdirSync(OUT).filter((f) => f.split('.')[0] === id).forEach((f) => fs.unlinkSync(path.join(OUT, f)));
        fs.writeFileSync(path.join(OUT, id + '.jpg'), Buffer.from(await r.arrayBuffer()));
        db.prepare('UPDATE products SET image=? WHERE id=?').run('/products/' + id + '.jpg', Number(id));
        console.log('product', id, '<-', name);
        done = true; break;
      } catch (e) { console.log('  tried', name, '->', e.message); }
      await new Promise((r) => setTimeout(r, 700));
    }
    if (!done) console.log('FAILED product', id);
  }
  console.log('Done.');
})();
