import { api, fmt, LOCALE } from '../api';

export default function TxList({ list, onChange, notify }) {
  const remove = async (id) => {
    try { await api('/transactions/' + id, { method: 'DELETE' }); notify('Transaction deleted'); onChange(); }
    catch (x) { notify(x.message); }
  };
  return (
    <section className="card c7">
      <h3>Recent activity</h3>
      {list.length === 0 && <p className="empty">Nothing here yet. Add your first transaction to get started.</p>}
      <ul className="tx">
        {list.map((t) => (
          <li key={t._id}>
            <div className={`badge ${t.type}`}>{t.category[0]}</div>
            <div className="meta"><b>{t.category}</b>
              <span>{new Date(t.date).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })}{t.note ? ' · ' + t.note : ''}</span></div>
            <div className={`amt ${t.type}`}>{t.type === 'income' ? '+' : '−'}{fmt(t.amount)}</div>
            <button className="x" aria-label="Delete transaction" onClick={() => remove(t._id)}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
