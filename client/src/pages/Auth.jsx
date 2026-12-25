import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';

export default function Auth({ mode }) {
  const signup = mode === 'signup';
  const { authenticate, notify } = useApp();
  const nav = useNavigate();
  const from = useLocation().state?.from || '/';
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (signup) {
      if (f.name.trim().length < 2) return setErr('Please enter your full name.');
      if (f.password.length < 6) return setErr('Password must be at least 6 characters.');
      if (f.password !== f.confirm) return setErr('Passwords do not match.');
    }
    setBusy(true);
    try {
      const u = await authenticate(signup ? 'register' : 'login', { name: f.name, email: f.email, password: f.password });
      notify(`Welcome, ${u.name}!`); nav(from, { replace: true });
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-sky/50 px-4 py-12">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-navy">{signup ? 'Create your account' : 'Welcome back'}</h1>
        {!signup && <div className="rounded-xl bg-sky p-3 text-sm text-navy">
          Demo account: <b>demo@nextshop.com</b> / <b>demo123</b>
          <button type="button" className="ml-2 font-semibold text-royal underline" onClick={() => setF({ ...f, email: 'demo@nextshop.com', password: 'demo123' })}>Fill</button></div>}
        {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{err}</p>}
        {signup && <input className="input" placeholder="Full name" value={f.name} onChange={on('name')} />}
        <input className="input" type="email" placeholder="Email address" value={f.email} onChange={on('email')} required />
        <input className="input" type="password" placeholder="Password" value={f.password} onChange={on('password')} required />
        {signup && <input className="input" type="password" placeholder="Confirm password" value={f.confirm} onChange={on('confirm')} />}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait...' : signup ? 'Sign up' : 'Login'}</button>
        <p className="text-center text-sm text-slate-600">
          {signup ? <>Already have an account? <Link className="font-semibold text-royal" to="/login">Login</Link></>
            : <>New to NextShop? <Link className="font-semibold text-royal" to="/signup">Create account</Link></>}
        </p>
      </form>
    </div>
  );
}
