const f = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

const FOOD_TIP = 'Planning meals and cooking at home a few more days a week usually cuts this fastest.';

function buildInsights({ income, expense, savingsRate, byCategory, prev, budgets = [] }) {
  if (!income && !expense) {
    return [{ title: 'Add your first transactions', detail: 'Log income and spending to see personal insights here.', tone: 'tip' }];
  }
  const out = [];

  const top = byCategory[0];
  if (top) {
    const share = Math.round((top.total / Math.max(expense, 1)) * 100);
    out.push({
      title: `You spend more on ${top.category} than anything else`,
      detail: `${top.category} is ${share}% of your spending (${f(top.total)}). ${top.category === 'Food' ? FOOD_TIP : 'Set a monthly budget for it to keep it in check.'}`,
      tone: share >= 40 ? 'warn' : 'tip'
    });
  }

  const jump = byCategory
    .map((c) => {
      const p = ((prev && prev.byCategory) || []).find((x) => x.category === c.category);
      return p && p.total > 0 ? { ...c, ch: Math.round(((c.total - p.total) / p.total) * 100) } : null;
    })
    .filter((x) => x && x.ch >= 20 && x.total >= 500)
    .sort((a, b) => b.ch - a.ch)[0];
  if (jump) out.push({ title: `${jump.category} is up ${jump.ch}% on last month`, detail: `You spent ${f(jump.total)} on ${jump.category} so far. Check for one-off purchases you can skip.`, tone: 'warn' });

  if (income > 0) {
    if (savingsRate >= 20) out.push({ title: `You saved ${savingsRate}% of your income`, detail: `${f(income - expense)} is left after expenses. Move part of it into savings so it doesn't get spent.`, tone: 'good' });
    else if (savingsRate >= 0) out.push({ title: 'Savings rate is under 20%', detail: `You saved ${savingsRate}%. Cutting about ${f(income * 0.2 - (income - expense))} from spending would reach the common 20% target.`, tone: 'warn' });
    else out.push({ title: 'Spending is above income', detail: `You spent ${f(expense - income)} more than you earned. Review your biggest category first.`, tone: 'warn' });
  }

  const over = budgets.filter((b) => b.pct >= 100), near = budgets.filter((b) => b.pct >= 80 && b.pct < 100);
  if (over.length) out.push({ title: `Over budget: ${over.map((b) => b.category).join(', ')}`, detail: 'Pause non-essential spending in these categories for the rest of the month.', tone: 'warn' });
  else if (near.length) out.push({ title: `Close to your ${near[0].category} limit`, detail: `You have used ${near[0].pct}% of that budget. Slow down to stay under.`, tone: 'warn' });
  else if (budgets.length) out.push({ title: 'All budgets on track', detail: 'Every category is under 80% of its limit. Keep going.', tone: 'good' });

  if (prev && prev.expense > 0) {
    const ch = Math.round(((expense - prev.expense) / prev.expense) * 100);
    if (Math.abs(ch) >= 5) out.push({ title: ch > 0 ? `Total spending up ${ch}%` : `Total spending down ${Math.abs(ch)}%`, detail: ch > 0 ? 'Compared with last month. Look at recent larger purchases.' : 'Compared with last month. Nice trend.', tone: ch > 0 ? 'warn' : 'good' });
  }
  return out.slice(0, 4);
}

module.exports = { buildInsights };
