const router = require('express').Router();
const Budget = require('../models/Budget');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');
const { getSummary, getBudgets } = require('../utils/stats');

router.use(auth);

router.get('/', wrap(async (req, res) => {
  const s = await getSummary(req.userId);
  res.json(await getBudgets(req.userId, s.byCategory));
}));

// Create or update the monthly limit for a category
router.post('/', wrap(async (req, res) => {
  const { category, limit } = req.body;
  if (!category || !(Number(limit) > 0)) return res.status(400).json({ message: 'Pick a category and enter a limit above 0.' });
  const b = await Budget.findOneAndUpdate({ user: req.userId, category }, { limit: Number(limit) }, { upsert: true, new: true });
  res.status(201).json(b);
}));

router.delete('/:id', wrap(async (req, res) => {
  await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
  res.json({ ok: true });
}));

module.exports = router;
