import { useState } from 'react';
import { api, CATS } from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function TxForm({ onDone, notify }) {
  const [type, setType] = useState('expense');
  const [f, setF] = useState({ amount: '', category: CATS.expense[0], date: today(), note: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pickType = (t) => { setType(t); setF({ ...f, category: CATS[t][0] }); };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api('/transactions', { method: 'POST', body: { type, ...f } });
      setF({ ...f, amount: '', note: '' });
      notify(type === 'income' ? 'Income added' : 'Expense added');
      onDone();
    } catch (x) { notify(x.message); }
  };

  return (
    <section className="card c4">
      <h3>Add transaction</h3>
      <form onSubmit={submit}>
        <div className="seg">
          <button type="button" className={type === 'expense' ? 'on' : ''} onClick={() => pickType('expense')}>Expense</button>
          <button type="button" className={type === 'income' ? 'on' : ''} onClick={() => pickType('income')}>Income</button>
        </div>
        <label>Amount<input type="number" min="0.01" step="0.01" placeholder="0.00" value={f.amount} onChange={set('amount')} required /></label>
        <label>Category<select value={f.category} onChange={set('category')}>{CATS[type].map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="two">
          <label>Date<input type="date" value={f.date} onChange={set('date')} required /></label>
          <label>Note<input maxLength={80} placeholder="Optional" value={f.note} onChange={set('note')} /></label>
        </div>
        <button className="btn primary" type="submit">Add transaction</button>
      </form>
    </section>
  );
}
