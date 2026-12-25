// Simple monitoring dashboard (demo only - no admin login to keep the project simple).
const router = require('express').Router();
const { db } = require('../db');
const R = require('../recommender');

router.get('/stats', (req, res) => {
  const count = t => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;
  const mostViewed = db.prepare(`SELECT p.id, p.name, COUNT(*) views FROM user_interactions i JOIN products p ON p.id=i.product_id
    WHERE i.interaction_type='view' GROUP BY p.id ORDER BY views DESC LIMIT 5`).all();

  // "Most recommended": run the engine for every session and count how often each product is in its top 5
  const trans = R.buildTransitions(); const tally = {};
  db.prepare('SELECT DISTINCT session_id FROM user_interactions').all().forEach(s =>
    R.recommend(s.session_id, { limit: 5, trans }).filter(r => r.score > 0).forEach(r => {
      tally[r.id] = tally[r.id] || { id: r.id, name: r.name, times: 0 }; tally[r.id].times++; }));
  const mostRecommended = Object.values(tally).sort((a, b) => b.times - a.times).slice(0, 5);

  res.json({ users: count('users'), products: count('products'), orders: count('orders'),
    interactions: count('user_interactions'), supportMessages: count('support_messages'), mostViewed, mostRecommended });
});

module.exports = router;
