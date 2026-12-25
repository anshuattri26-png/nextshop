// Small helpers shared by several routes.
const { db } = require('./db');

// Cart/wishlist belong to the logged-in user, or to the browsing session for guests.
function owner(req) {
  return req.session.userId ? { col: 'user_id', val: req.session.userId } : { col: 'session_id', val: req.sessionID };
}

// Save one interaction (view / cart / wishlist / purchase) in the current browsing session.
function track(req, productId, type) {
  const p = db.prepare('SELECT id,name FROM products WHERE id=?').get(productId);
  if (!p) return false;
  db.prepare('INSERT INTO user_interactions(session_id,user_id,product_id,product_name,interaction_type) VALUES(?,?,?,?,?)')
    .run(req.sessionID, req.session.userId || null, p.id, p.name, type);
  return true;
}

// After login, move the guest's cart & wishlist to the user's account.
function mergeGuestData(userId, sessionId) {
  db.prepare('SELECT * FROM cart WHERE session_id=?').all(sessionId).forEach(r => {
    const ex = db.prepare('SELECT id FROM cart WHERE user_id=? AND product_id=?').get(userId, r.product_id);
    if (ex) { db.prepare('UPDATE cart SET quantity=quantity+? WHERE id=?').run(r.quantity, ex.id); db.prepare('DELETE FROM cart WHERE id=?').run(r.id); }
    else db.prepare('UPDATE cart SET user_id=?, session_id=NULL WHERE id=?').run(userId, r.id);
  });
  db.prepare('SELECT * FROM wishlist WHERE session_id=?').all(sessionId).forEach(r => {
    const ex = db.prepare('SELECT id FROM wishlist WHERE user_id=? AND product_id=?').get(userId, r.product_id);
    if (ex) db.prepare('DELETE FROM wishlist WHERE id=?').run(r.id);
    else db.prepare('UPDATE wishlist SET user_id=?, session_id=NULL WHERE id=?').run(userId, r.id);
  });
  db.prepare('UPDATE sessions SET user_id=? WHERE id=?').run(userId, sessionId);
}

module.exports = { owner, track, mergeGuestData };
