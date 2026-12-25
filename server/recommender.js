/*
 * RECOMMENDATION ENGINE - Session-Based Next-Item Recommendation
 * ---------------------------------------------------------------
 * 1. Every interaction is stored in user_interactions (session, product, type, time).
 * 2. buildTransitions() looks at ALL sessions and counts how often product B
 *    was explored right after product A  ->  "transition counts".
 * 3. recommend() takes the products of the CURRENT session. Each product votes for
 *    its likely next products using  P(B | A) = count(A->B) / total transitions from A.
 *    Recent products get a higher weight (decay 0.6 per step back).
 * 4. If there are not enough candidates, popular / top-rated products fill the list.
 */
const { db, PRODUCT_SQL } = require('./db');

// Stronger actions say more about interest than a plain view.
const WEIGHT = { view: 1, cart: 2, wishlist: 2, purchase: 3 };
const DECAY = 0.6;

// Product ids visited in a session, in order (consecutive repeats collapsed).
function sessionSequence(sessionId) {
  const rows = db.prepare('SELECT product_id FROM user_interactions WHERE session_id=? ORDER BY timestamp, id').all(sessionId);
  const seq = [];
  rows.forEach(r => { if (seq[seq.length - 1] !== r.product_id) seq.push(r.product_id); });
  return seq;
}

// Map: fromProduct -> Map(toProduct -> weighted count)
function buildTransitions() {
  const rows = db.prepare('SELECT session_id, product_id, interaction_type FROM user_interactions ORDER BY session_id, timestamp, id').all();
  const bySession = {};
  rows.forEach(r => {
    const list = (bySession[r.session_id] = bySession[r.session_id] || []);
    const last = list[list.length - 1];
    const w = WEIGHT[r.interaction_type] || 1;
    if (last && last.pid === r.product_id) last.w = Math.max(last.w, w); // same product again: keep the stronger action
    else list.push({ pid: r.product_id, w });
  });
  const trans = new Map();
  Object.values(bySession).forEach(list => {
    for (let i = 0; i < list.length - 1; i++) {
      const a = list[i].pid, b = list[i + 1];
      if (!trans.has(a)) trans.set(a, new Map());
      trans.get(a).set(b.pid, (trans.get(a).get(b.pid) || 0) + b.w);
    }
  });
  return trans;
}

// Popularity fallback: weighted interaction count, then rating.
function popular(limit = 8, exclude = []) {
  const rows = db.prepare(`${PRODUCT_SQL}
    LEFT JOIN (SELECT product_id, SUM(CASE interaction_type WHEN 'purchase' THEN 3 WHEN 'cart' THEN 2 WHEN 'wishlist' THEN 2 ELSE 1 END) AS pop
               FROM user_interactions GROUP BY product_id) x ON x.product_id = p.id
    ORDER BY COALESCE(x.pop,0) DESC, p.rating DESC`).all();
  return rows.filter(p => !exclude.includes(p.id)).slice(0, limit);
}

function topRated(limit = 8) {
  return db.prepare(`${PRODUCT_SQL} ORDER BY p.rating DESC, p.price ASC LIMIT ?`).all(limit);
}

// Main function. Returns [{...product, score, reason}]
function recommend(sessionId, { currentProductId, limit = 8, trans } = {}) {
  let seq = sessionSequence(sessionId);
  if (currentProductId) seq = seq.filter(id => id !== currentProductId).concat(currentProductId);
  trans = trans || buildTransitions();
  const seen = new Set(seq);
  const scores = {};

  [...seq].reverse().forEach((pid, steps) => {
    const out = trans.get(pid);
    if (!out) return;
    const total = [...out.values()].reduce((a, b) => a + b, 0);
    const recency = Math.pow(DECAY, steps);
    out.forEach((count, next) => {
      if (seen.has(next)) return;
      scores[next] = (scores[next] || 0) + recency * (count / total);
    });
  });

  const ids = Object.keys(scores).map(Number).sort((a, b) => scores[b] - scores[a]).slice(0, limit);
  const result = ids.map(id => ({ ...db.prepare(PRODUCT_SQL + ' WHERE p.id=?').get(id), score: +scores[id].toFixed(3), reason: 'Session transitions' }));

  // Fallback when there is not enough session data
  if (result.length < limit) {
    const taken = [...seen, ...ids];
    popular(limit, taken).slice(0, limit - result.length).forEach(p => result.push({ ...p, score: 0, reason: 'Popular fallback' }));
  }
  return result;
}

// "Frequently explored together": products that appear in the same session as productId.
function coExplored(productId, limit = 4) {
  return db.prepare(`${PRODUCT_SQL}
    JOIN (SELECT b.product_id pid, COUNT(DISTINCT a.session_id) together
          FROM user_interactions a JOIN user_interactions b ON a.session_id=b.session_id AND b.product_id!=a.product_id
          WHERE a.product_id=? GROUP BY b.product_id) t ON t.pid=p.id
    ORDER BY t.together DESC, p.rating DESC LIMIT ?`).all(productId, limit);
}

// P(next | product) for the insights page.
function transitionsFrom(productId, trans) {
  const out = (trans || buildTransitions()).get(productId);
  if (!out) return [];
  const total = [...out.values()].reduce((a, b) => a + b, 0);
  return [...out.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, count]) => ({
    product: db.prepare(PRODUCT_SQL + ' WHERE p.id=?').get(id), count, probability: +(count / total * 100).toFixed(1) }));
}

module.exports = { recommend, popular, topRated, coExplored, transitionsFrom, buildTransitions, sessionSequence };
