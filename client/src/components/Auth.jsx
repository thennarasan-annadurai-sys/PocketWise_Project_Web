import { useState } from 'react';
import { api, setToken } from '../api';

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const d = await api('/auth/' + mode, { method: 'POST', body: f });
      setToken(d.token);
      onAuth(d.user);
    } catch (x) { setErr(x.message); }
  };

  return (
    <main className="auth">
      <section className="auth-intro">
        <div className="logo"><span className="logo-dot" />Pocketwise</div>
        <h1>Know where your money goes, before it's gone.</h1>
        <p>Track income and spending, set monthly budgets, and get plain-language advice on what to change next.</p>
      </section>
      <section className="card auth-card">
        <div className="seg">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setErr(''); }} type="button">Log in</button>
          <button className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setErr(''); }} type="button">Create account</button>
        </div>
        <form onSubmit={submit}>
          {mode === 'register' && <label>Name<input value={f.name} onChange={set('name')} placeholder="Your name" /></label>}
          <label>Email<input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" required /></label>
          <label>Password<input type="password" value={f.password} onChange={set('password')} placeholder="At least 6 characters" minLength={6} required /></label>
          <p className="err" role="alert">{err}</p>
          <button className="btn primary" type="submit">{mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
      </section>
    </main>
  );
}
