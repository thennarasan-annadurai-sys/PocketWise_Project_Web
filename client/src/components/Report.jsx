import { useEffect, useState } from 'react';
import { api, fmt, LOCALE } from '../api';

const thisMonth = () => new Date().toISOString().slice(0, 7);
const change = (a, b) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);

// good = whether an increase is good news (income) or bad news (spending)
function Delta({ now, before, upIsGood }) {
  const c = change(now, before);
  if (c === null) return <small>No data last month</small>;
  const good = upIsGood ? c >= 0 : c <= 0;
  return <small className={good ? 'good' : 'bad'}>{c >= 0 ? '▲' : '▼'} {Math.abs(c)}% vs last month</small>;
}

function downloadCsv(r) {
  const rows = [['Pocketwise monthly report', r.label], ['Income', r.income], ['Spent', r.expense], ['Saved', r.savings], ['Savings rate %', r.savingsRate], [],
    ['Category', 'Spent', 'Last month'], ...r.byCategory.map((c) => [c.category, c.total, c.prev]), [], ['Top expenses', 'Amount', 'Date'],
    ...r.topExpenses.map((t) => [t.category + (t.note ? ' - ' + t.note.replace(/,/g, ' ') : ''), t.amount, t.date.slice(0, 10)])];
  const blob = new Blob([rows.map((x) => x.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `pocketwise-${r.month}.csv`; a.click();
  URL.revokeObjectURL(a.href);
}

export default function Report({ notify }) {
  const [month, setMonth] = useState(thisMonth());
  const [r, setR] = useState(null);

  useEffect(() => {
    let live = true;
    api('/reports?month=' + month).then((d) => live && setR(d)).catch((e) => notify(e.message));
    return () => { live = false; };
  }, [month, notify]);

  return (
    <>
      <div className="report-head">
        <div><p className="muted">Monthly report</p><h2>{r ? r.label : '…'}</h2></div>
        <div className="report-tools no-print">
          <input type="month" value={month} max={thisMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Choose month" />
          <button className="btn soft" disabled={!r} onClick={() => downloadCsv(r)}>Download CSV</button>
          <button className="btn soft" onClick={() => window.print()}>Print / Save PDF</button>
        </div>
      </div>

      {r && (r.count === 0 ? (
        <section className="card"><p className="empty">No transactions in {r.label}. Pick another month or add some on the dashboard.</p></section>
      ) : (
        <>
          <div className="kpis">
            <div className="card kpi"><span>Income</span><b>{fmt(r.income)}</b><Delta now={r.income} before={r.prev.income} upIsGood /></div>
            <div className="card kpi"><span>Spent</span><b>{fmt(r.expense)}</b><Delta now={r.expense} before={r.prev.expense} /></div>
            <div className="card kpi"><span>Saved</span><b>{fmt(r.savings)}</b><small>{r.count} transactions</small></div>
            <div className="card kpi"><span>Savings rate</span><b>{r.savingsRate}%</b><small>{r.savingsRate >= 20 ? 'Healthy' : 'Aim for 20%+'}</small></div>
          </div>

          <div className="grid">
            <section className="card c7">
              <h3>Where the money went</h3>
              {r.byCategory.length === 0 && <p className="empty">No expenses this month.</p>}
              {r.byCategory.map((c) => (
                <div className="bud" key={c.category}>
                  <div className="bud-h"><b>{c.category}</b><span>{fmt(c.total)} · {Math.round((c.total / Math.max(r.expense, 1)) * 100)}%</span></div>
                  <div className="bar"><i style={{ width: (c.total / Math.max(r.byCategory[0].total, 1)) * 100 + '%' }} /></div>
                  <Delta now={c.total} before={c.prev} />
                </div>
              ))}
            </section>
            <div className="c5 stack">
              <section className="card insights">
                <h3>Highlights</h3>
                <div className="ins-list one">{r.highlights.map((i, k) => <div className={`ins ${i.tone}`} key={k}><b>{i.title}</b><p>{i.detail}</p></div>)}</div>
              </section>
              <section className="card">
                <h3>Biggest expenses</h3>
                <ul className="tx">
                  {r.topExpenses.map((t) => (
                    <li key={t._id}><div className="meta"><b>{t.category}</b>
                      <span>{new Date(t.date).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })}{t.note ? ' · ' + t.note : ''}</span></div>
                      <div className="amt">{fmt(t.amount)}</div></li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </>
      ))}
    </>
  );
}
