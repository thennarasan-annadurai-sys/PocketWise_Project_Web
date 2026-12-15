import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Insights({ dep }) {
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    api('/insights').then((d) => live && setList(d.insights)).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [dep]);

  return (
    <section className="card c8 insights">
      <h3>AI insights</h3>
      <div className="ins-list">
        {err && <p className="empty">{err}</p>}
        {!list && !err && <p className="loading">Reading your numbers…</p>}
        {list && list.map((i, k) => (
          <div className={`ins ${i.tone}`} key={k}><b>{i.title}</b><p>{i.detail}</p></div>
        ))}
      </div>
      <p className="tiny">Calculated on your own server from your data. No external API, works offline.</p>
    </section>
  );
}
