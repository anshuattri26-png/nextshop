const router = require('express').Router();
const { db, PRODUCT_SQL } = require('../db');
const R = require('../recommender');

router.get('/for-you', (req, res) => res.json(R.recommend(req.sessionID, { limit: 8 })));
router.get('/next/:id', (req, res) => res.json(R.recommend(req.sessionID, { currentProductId: Number(req.params.id), limit: 4 })));
router.get('/together/:id', (req, res) => res.json(R.coExplored(Number(req.params.id), 4)));
router.get('/trending', (req, res) => res.json(R.popular(8)));

// Recently viewed products of the current session / logged-in user (latest first, no duplicates)
router.get('/recent', (req, res) => {
  const rows = db.prepare(`SELECT product_id, MAX(id) last FROM user_interactions
    WHERE interaction_type='view' AND (session_id=? OR (user_id IS NOT NULL AND user_id=?))
    GROUP BY product_id ORDER BY last DESC LIMIT 8`).all(req.sessionID, req.session.userId || -1);
  res.json(rows.map(r => db.prepare(PRODUCT_SQL + ' WHERE p.id=?').get(r.product_id)));
});

// Everything the "Recommendation Insights" page needs
router.get('/insights', (req, res) => {
  const trans = R.buildTransitions();
  const seq = R.sessionSequence(req.sessionID);
  const names = id => db.prepare('SELECT id,name,image FROM products WHERE id=?').get(id);
  const last = seq.length ? names(seq[seq.length - 1]) : null;
  res.json({
    sessionId: req.sessionID,
    productsViewed: seq.length,
    sequence: seq.map(names),
    lastViewed: last,
    recommendations: R.recommend(req.sessionID, { limit: 6, trans }),
    transitions: last ? R.transitionsFrom(last.id, trans) : [],
    totalInteractions: db.prepare('SELECT COUNT(*) n FROM user_interactions').get().n,
    totalSessions: db.prepare('SELECT COUNT(DISTINCT session_id) n FROM user_interactions').get().n,
  });
});

module.exports = router;
