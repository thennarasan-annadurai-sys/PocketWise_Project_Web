import { useState, useEffect, useCallback, useRef } from 'react';
import { api, setToken, hasToken } from './api';
import Auth from './components/Auth';
import Hero from './components/Hero';
import Charts from './components/Charts';
import TxForm from './components/TxForm';
import Insights from './components/Insights';
import Budgets from './components/Budgets';
import TxList from './components/TxList';
import Report from './components/Report';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!hasToken());
  const [view, setView] = useState('dashboard');
  const [data, setData] = useState(null);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const notify = useCallback((m) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2600);
  }, []);

  const logout = useCallback(() => { setToken(null); setUser(null); setData(null); setView('dashboard'); }, []);

  useEffect(() => {
    window.addEventListener('pw-logout', logout);
    return () => window.removeEventListener('pw-logout', logout);
  }, [logout]);

  useEffect(() => {
    if (!hasToken()) return;
    api('/auth/me').then((d) => setUser(d.user)).catch(logout).finally(() => setReady(true));
  }, [logout]);

  const load = useCallback(async () => {
    try {
      const [summary, tx, budgets] = await Promise.all([api('/transactions/summary'), api('/transactions?limit=30'), api('/budgets')]);
      setData({ summary, tx, budgets });
    } catch (e) { notify(e.message); }
  }, [notify]);

  useEffect(() => { if (user) load(); }, [user, load]);

  if (!ready) return null;

  return (
    <>
      <div id="toast" className={toast ? 'show' : ''} role="status" aria-live="polite">{toast}</div>
      {!user ? (
        <Auth onAuth={setUser} />
      ) : (
        <>
          <header className="top no-print">
            <div className="logo"><span className="logo-dot" />Pocketwise</div>
            <div className="seg nav">
              <button className={view === 'dashboard' ? 'on' : ''} onClick={() => setView('dashboard')}>Dashboard</button>
              <button className={view === 'report' ? 'on' : ''} onClick={() => setView('report')}>Monthly report</button>
            </div>
            <div className="who"><span>{user.name}</span><button className="btn ghost" onClick={logout}>Log out</button></div>
          </header>
          <main className="wrap">
            {view === 'report' ? (
              <Report notify={notify} />
            ) : data && (
              <>
                <Hero s={data.summary} />
                <div className="grid">
                  <Charts s={data.summary} />
                  <TxForm onDone={load} notify={notify} />
                  <Insights dep={data.summary} />
                  <Budgets list={data.budgets} onChange={load} notify={notify} />
                  <TxList list={data.tx} onChange={load} notify={notify} />
                </div>
              </>
            )}
          </main>
        </>
      )}
    </>
  );
}
