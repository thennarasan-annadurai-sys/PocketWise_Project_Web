const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pick = (arr, t) => (arr.find((x) => x._id === t) || { total: 0 }).total;

// Totals and category breakdown for one calendar month (m is 0-based)
async function monthData(uid, y, m) {
  const match = { user: uid, date: { $gte: new Date(y, m, 1), $lt: new Date(y, m + 1, 1) } };
  const [tot, cat, count] = await Promise.all([
    Transaction.aggregate([{ $match: match }, { $group: { _id: '$type', total: { $sum: '$amount' } } }]),
    Transaction.aggregate([
      { $match: { ...match, type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]),
    Transaction.countDocuments(match)
  ]);
  const income = pick(tot, 'income'), expense = pick(tot, 'expense');
  return {
    income, expense, savings: income - expense, count,
    savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
    byCategory: cat.map((c) => ({ category: c._id, total: c.total }))
  };
}

async function getSummary(userId) {
  const uid = new mongoose.Types.ObjectId(userId);
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const sixAgo = new Date(y, m - 5, 1);

  const [cur, prev, allTime, monthlyRaw] = await Promise.all([
    monthData(uid, y, m),
    monthData(uid, y, m - 1),
    Transaction.aggregate([{ $match: { user: uid } }, { $group: { _id: '$type', total: { $sum: '$amount' } } }]),
    Transaction.aggregate([
      { $match: { user: uid, date: { $gte: sixAgo } } },
      { $group: { _id: { y: { $year: '$date' }, m: { $month: '$date' }, t: '$type' }, total: { $sum: '$amount' } } }
    ])
  ]);

  const monthly = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(y, m - i, 1);
    const get = (t) => (monthlyRaw.find((r) => r._id.y === d.getFullYear() && r._id.m === d.getMonth() + 1 && r._id.t === t) || { total: 0 }).total;
    monthly.push({ label: MONTHS[d.getMonth()], income: get('income'), expense: get('expense') });
  }
  return { ...cur, prev, balance: pick(allTime, 'income') - pick(allTime, 'expense'), monthly };
}

async function getBudgets(userId, byCategory) {
  const budgets = await Budget.find({ user: userId }).sort('category').lean();
  return budgets.map((b) => {
    const spent = (byCategory.find((c) => c.category === b.category) || { total: 0 }).total;
    return { _id: b._id, category: b.category, limit: b.limit, spent, pct: Math.round((spent / b.limit) * 100) };
  });
}

module.exports = { monthData, getSummary, getBudgets };
