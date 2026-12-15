const router = require('express').Router();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');
const { monthData, getBudgets } = require('../utils/stats');
const { buildInsights } = require('../utils/insights');

router.use(auth);

// GET /api/reports?month=2026-12
router.get('/', wrap(async (req, res) => {
  const m = /^(\d{4})-(\d{2})$/.exec(req.query.month || '');
  const now = new Date();
  const y = m ? +m[1] : now.getFullYear();
  const mo = m ? +m[2] - 1 : now.getMonth();
  if (mo < 0 || mo > 11) return res.status(400).json({ message: 'Choose a valid month.' });

  const uid = new mongoose.Types.ObjectId(req.userId);
  const range = { $gte: new Date(y, mo, 1), $lt: new Date(y, mo + 1, 1) };
  const [cur, prev, top] = await Promise.all([
    monthData(uid, y, mo),
    monthData(uid, y, mo - 1),
    Transaction.find({ user: uid, type: 'expense', date: range }).sort({ amount: -1 }).limit(5).lean()
  ]);
  const budgets = await getBudgets(req.userId, cur.byCategory);

  res.json({
    ...cur,
    month: `${y}-${String(mo + 1).padStart(2, '0')}`,
    label: new Date(y, mo, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }),
    prev: { income: prev.income, expense: prev.expense },
    byCategory: cur.byCategory.map((c) => ({ ...c, prev: (prev.byCategory.find((p) => p.category === c.category) || { total: 0 }).total })),
    topExpenses: top.map((t) => ({ _id: t._id, category: t.category, note: t.note, amount: t.amount, date: t.date })),
    budgets,
    highlights: buildInsights({ ...cur, prev, budgets })
  });
}));

module.exports = router;
