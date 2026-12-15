const router = require('express').Router();
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');
const { getSummary } = require('../utils/stats');

router.use(auth);

router.get('/summary', wrap(async (req, res) => res.json(await getSummary(req.userId))));

router.get('/', wrap(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 30, 200);
  const q = { user: req.userId };
  if (req.query.type) q.type = req.query.type;
  res.json(await Transaction.find(q).sort({ date: -1, createdAt: -1 }).limit(limit));
}));

router.post('/', wrap(async (req, res) => {
  const { type, amount, category, note, date } = req.body;
  if (!['income', 'expense'].includes(type)) return res.status(400).json({ message: 'Choose income or expense.' });
  if (!(Number(amount) > 0)) return res.status(400).json({ message: 'Enter an amount greater than 0.' });
  if (!category) return res.status(400).json({ message: 'Pick a category.' });
  const tx = await Transaction.create({ user: req.userId, type, amount: Number(amount), category, note, date: date || Date.now() });
  res.status(201).json(tx);
}));

router.delete('/:id', wrap(async (req, res) => {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!tx) return res.status(404).json({ message: 'Transaction not found.' });
  res.json({ ok: true });
}));

module.exports = router;
