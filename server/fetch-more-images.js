// Finds real photos on Wikimedia Commons for the products that still have no image.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'client', 'public', 'products');
fs.mkdirSync(OUT, { recursive: true });
const UA = { 'User-Agent': 'NextShopStudentProject/1.0 (college project)' };

const SEARCH = {
  3: 'wireless computer mouse',
  4: 'mechanical keyboard',
  5: 'laptop stand',
  6: 'USB hub',
  14: 'leather wallet',
  24: 'cordless vacuum cleaner',
  31: 'dumbbell set',
};

async function findPhoto(term) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=15'
    + '&gsrsearch=' + encodeURIComponent(term + ' filetype:bitmap')
    + '&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=600';
  const data = await (await fetch(url, { headers: UA })).json();
  const pages = Object.values(data.query?.pages || {}).sort((a, b) => a.index - b.index);
  for (const p of pages) {
    const i = p.imageinfo?.[0];
    if (i && i.mime === 'image/jpeg' && i.width >= 600 && i.thumburl) return { url: i.thumburl, title: p.title };
  }
  return null;
}

(async () => {
  const db = new DatabaseSync(path.join(__dirname, 'nextshop.db'));
  for (const [id, term] of Object.entries(SEARCH)) {
    try {
      const hit = await findPhoto(term);
      if (!hit) { console.log('no photo found for', term); continue; }
      const r = await fetch(hit.url, { headers: UA });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const file = id + '.jpg';
      fs.writeFileSync(path.join(OUT, file), Buffer.from(await r.arrayBuffer()));
      db.prepare('UPDATE products SET image=? WHERE id=?').run('/products/' + file, Number(id));
      console.log('product', id, '<-', hit.title);
    } catch (e) { console.log('failed', term, e.message); }
    await new Promise((r) => setTimeout(r, 800));
  }
  console.log('Done.');
})();
