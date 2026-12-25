import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown, Mail } from 'lucide-react';
import { api } from '../api.js';
import { useApp } from '../context/AppContext.jsx';

const FAQ = [
  ['How do I track my order?', 'Open My Orders. Each order shows its status: Processing, Shipped or Delivered.'],
  ['What is the return policy?', 'Items can be returned within 7 days of delivery in original condition (demo policy).'],
  ['Which payment methods are supported?', 'NextShop is an educational project. Checkout is simulated and no real payment is taken.'],
  ['How do I reset or manage my account?', 'Log in and open your profile. Passwords are stored securely using bcrypt hashing.'],
  ['How do recommendations work?', 'We record the products you view in your session and learn which products people usually open next. Those transitions are used to predict your next product.'],
];

export default function Support() {
  const { user, notify } = useApp();
  const { hash } = useLocation();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(0);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  useEffect(() => { if (hash) document.querySelector(hash)?.scrollIntoView(); }, [hash]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api('/support', { method: 'POST', body: f }); setSent(true); setF({ ...f, subject: '', message: '' }); }
    catch (err) { notify(err.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-2">
      <div>
        <h1 className="text-3xl font-bold text-navy">Customer Support</h1>
        <p className="mt-2 flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-royal" />support@nextshop.com</p>
        <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
          {sent && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">Thanks! Your message has been saved. We will get back to you soon.</p>}
          <input className="input" placeholder="Name" value={f.name} onChange={on('name')} required />
          <input className="input" type="email" placeholder="Email" value={f.email} onChange={on('email')} required />
          <input className="input" placeholder="Subject" value={f.subject} onChange={on('subject')} required />
          <textarea className="input h-32" placeholder="Message" value={f.message} onChange={on('message')} required />
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Sending...' : 'Submit'}</button>
        </form>
      </div>
      <div id="faq">
        <h2 className="text-2xl font-bold text-navy">Frequently Asked Questions</h2>
        <div className="mt-6 space-y-3">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="card p-4">
              <button className="flex w-full items-center justify-between text-left font-semibold text-navy" onClick={() => setOpen(open === i ? -1 : i)}>
                {q}<ChevronDown className={`h-4 w-4 transition ${open === i ? 'rotate-180' : ''}`} /></button>
              {open === i && <p className="mt-2 text-sm text-slate-600">{a}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
