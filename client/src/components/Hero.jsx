import { fmt } from '../api';

export default function Hero({ s }) {
  const total = s.income + s.expense || 1;
  const rate = Math.max(0, Math.min(100, s.savingsRate));
  return (
    <section className="card hero">
      <div className="hero-main">
        <p className="muted">Total balance</p>
        <h2 className="balance">{fmt(s.balance)}</h2>
        <div className="flow">
          <div><span className="dot mint" />Income this month <b>{fmt(s.income)}</b></div>
          <div><span className="dot coral" />Spent this month <b>{fmt(s.expense)}</b></div>
        </div>
        <div className="split" aria-hidden="true">
          <i style={{ width: (s.income / total) * 100 + '%', background: 'var(--mint)' }} />
          <i style={{ width: (s.expense / total) * 100 + '%', background: 'var(--coral)' }} />
        </div>
      </div>
      <div className="orb-wrap">
        <div className="orb" style={{ '--p': rate }}>
          <div className="orb-core"><b>{s.savingsRate}%</b><span>saved this month</span></div>
        </div>
      </div>
    </section>
  );
}
