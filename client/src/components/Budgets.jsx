import { useState } from 'react';
import { api, fmt, CATS } from '../api';

export default function Budgets({ list, onChange, notify }) {
  const [cat, setCat] = useState(CATS.expense[0]);
  const [limit, setLimit] = useState('');

  const save = async (e) => {
    e.preventDefault();
    try { await api('/budgets', { method: 'POST', body: { category: cat, limit } }); setLimit(''); notify('Budget saved'); onChange(); }
    catch (x) { notify(x.message); }
  };
  const remove = async (id) => { try { await api('/budgets/' + id, { method: 'DELETE' }); onChange(); } catch (x) { notify(x.message); } };

  return (
    <section className="card c5">
      <h3>Monthly budgets</h3>
      <form className="bform" onSubmit={save}>
        <select value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.expense.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="number" min="1" placeholder="Limit" value={limit} onChange={(e) => setLimit(e.target.value)} required />
        <button className="btn soft" type="submit">Set budget</button>
      </form>
      {list.length === 0 && <p className="empty">No budgets yet. Pick a category and set a monthly limit.</p>}
      {list.map((b) => (
        <div className="bud" key={b._id}>
          <div className="bud-h"><b>{b.category}</b>
            <span>{fmt(b.spent)} of {fmt(b.limit)} <button className="x" aria-label="Remove budget" onClick={() => remove(b._id)}>×</button></span>
          </div>
          <div className="bar"><i className={b.pct >= 100 ? 'over' : b.pct >= 80 ? 'warn' : ''} style={{ width: Math.min(b.pct, 100) + '%' }} /></div>
        </div>
      ))}
    </section>
  );
}
