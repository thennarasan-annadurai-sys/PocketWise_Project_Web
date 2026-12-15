const router = require('express').Router();
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');
const { getSummary, getBudgets } = require('../utils/stats');
const { buildInsights } = require('../utils/insights');

router.use(auth);

router.get('/', wrap(async (req, res) => {
  const s = await getSummary(req.userId);
  const budgets = await getBudgets(req.userId, s.byCategory);
  res.json({ insights: buildInsights({ ...s, budgets }) });
}));

module.exports = router;
