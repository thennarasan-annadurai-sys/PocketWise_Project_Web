import { Chart as C, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { fmt, COLORS } from '../api';

C.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
C.defaults.color = '#9AA0C8';
C.defaults.font.family = "'DM Sans', sans-serif";

export default function Charts({ s }) {
  const has = s.byCategory.length > 0;
  return (
    <>
      <section className="card c5">
        <h3>Spending by category</h3>
        {has ? (
          <div className="chart">
            <Doughnut
              data={{ labels: s.byCategory.map((c) => c.category), datasets: [{ data: s.byCategory.map((c) => c.total), backgroundColor: COLORS, borderWidth: 0, hoverOffset: 10 }] }}
              options={{ maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'right', labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: (c) => ` ${c.label}: ${fmt(c.parsed)}` } } } }}
            />
          </div>
        ) : <p className="empty">No expenses this month yet. Add one to see your breakdown.</p>}
      </section>
      <section className="card c7">
        <h3>Income vs spending, last 6 months</h3>
        <div className="chart">
          <Bar
            data={{ labels: s.monthly.map((m) => m.label), datasets: [
              { label: 'Income', data: s.monthly.map((m) => m.income), backgroundColor: '#5EEAD4', borderRadius: 8, maxBarThickness: 26 },
              { label: 'Spending', data: s.monthly.map((m) => m.expense), backgroundColor: '#FF7A90', borderRadius: 8, maxBarThickness: 26 }] }}
            options={{ maintainAspectRatio: false, plugins: { legend: { labels: { usePointStyle: true, boxWidth: 8 } }, tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt(c.parsed.y)}` } } },
              scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,.07)' }, ticks: { callback: (v) => fmt(v) } } } }}
          />
        </div>
      </section>
    </>
  );
}
