import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { api, rupee } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Checkout() {
  const { user, cart, refresh, notify } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: user.name, email: user.email, phone: '', address: '', city: '', state: '', pin: '' });
  const [busy, setBusy] = useState(false);
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (!cart.length) return <Navigate to="/cart" replace />;

  const place = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const r = await api('/orders', { method: 'POST', body: f });
      await refresh(); notify('Order placed successfully'); nav('/order-confirmation/' + r.orderId);
    } catch (err) { notify(err.message, 'error'); } finally { setBusy(false); }
  };
  const field = (k, label, props = {}) => <div><label className="mb-1 block text-sm font-medium">{label}</label><input className="input" value={f[k]} onChange={on(k)} required {...props} /></div>;

  return (
    <form onSubmit={place} className="container-x grid gap-8 py-10 lg:grid-cols-3">
      <div className="card space-y-4 p-6 lg:col-span-2">
        <h1 className="text-2xl font-bold text-navy">Delivery Details</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('name', 'Customer Name')}{field('email', 'Email', { type: 'email' })}
          {field('phone', 'Phone Number', { maxLength: 10, placeholder: '10 digits' })}{field('pin', 'PIN Code', { maxLength: 6, placeholder: '6 digits' })}
        </div>
        {field('address', 'Delivery Address')}
        <div className="grid gap-4 sm:grid-cols-2">{field('city', 'City')}{field('state', 'State')}</div>
        <p className="rounded-xl bg-sky p-3 text-sm text-navy">Demo checkout only. No real payment is taken and no card details are collected.</p>
      </div>
      <aside className="card h-fit space-y-3 p-6">
        <h2 className="text-lg font-bold text-navy">Order Summary</h2>
        {cart.map((i) => <div key={i.id} className="flex justify-between text-sm"><span>{i.name} x {i.quantity}</span><span>{rupee(i.price * i.quantity)}</span></div>)}
        <div className="flex justify-between border-t pt-3 text-lg font-bold text-navy"><span>Total</span><span>{rupee(total)}</span></div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Placing order...' : 'Place Demo Order'}</button>
      </aside>
    </form>
  );
}

export function OrderConfirmation() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  useEffect(() => { api('/orders/' + id).then(setO).catch(() => {}); }, [id]);
  if (!o) return <Spinner />;
  return (
    <div className="container-x max-w-xl py-16 text-center">
      <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
      <h1 className="mt-4 text-3xl font-bold text-navy">Order Confirmed!</h1>
      <p className="mt-2 text-slate-600">Thank you, {o.name}. Your demo order has been placed.</p>
      <div className="card mt-6 p-6 text-left">
        <p className="text-sm text-slate-500">Order ID</p><p className="text-xl font-bold text-royal">{o.id}</p>
        <p className="mt-3 text-sm text-slate-500">Total</p><p className="font-bold">{rupee(o.total)}</p>
        <p className="mt-3 text-sm text-slate-500">Delivering to</p><p>{o.address}, {o.city}, {o.state} - {o.pin}</p>
      </div>
      <div className="mt-6 flex justify-center gap-3"><Link to="/orders" className="btn-primary px-6 py-3">My Orders</Link><Link to="/shop" className="btn-outline px-6 py-3">Keep Shopping</Link></div>
    </div>
  );
}
