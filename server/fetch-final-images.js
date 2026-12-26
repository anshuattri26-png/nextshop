// Downloads photos for dumbbell, yoga mat, wallet and vacuum cleaner from Wikimedia Commons.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'client', 'public', 'products');
fs.mkdirSync(OUT, { recursive: true });
const UA = { 'User-Agent': 'NextShopStudentProject/1.0 (college project)' };

// product id : candidate Commons file names (first one that works is used)
const FILES = {
  14: ["A men's wallet.jpg", 'Aarong leather wallet.jpg', "Kyle's Wallet (4081125688).jpg"],
  24: ['Dyson V6 cordless stick vacuum.jpg', 'Dyson Cyclone V10 Absolute cordless stick vacuum.jpg', 'Sharp EC-AR2XT-N 20191207.jpg', 'Dyson DC19 vacuum cleaner.jpg'],
  29: ['Yoga mat.jpg'],
  31: ['A pair of dumbbells.jpeg', 'Dumbbells (13670766544).jpg', 'Dumbbells - Hanteln (3211594364).jpg'],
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
