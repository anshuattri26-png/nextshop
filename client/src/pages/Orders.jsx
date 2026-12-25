import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { api, rupee } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Spinner from '../components/Spinner.jsx';

const color = { Processing: 'bg-amber-100 text-amber-700', Shipped: 'bg-blue-100 text-royal', Delivered: 'bg-green-100 text-green-700' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api('/orders').then(setOrders); }, []);
  if (!orders) return <Spinner />;
  return (
    <div className="container-x py-10">
      <h1 className="mb-6 text-3xl font-bold text-navy">My Orders</h1>
      {orders.length === 0 ? (
        <div className="py-16 text-center"><Package className="mx-auto h-14 w-14 text-slate-300" /><p className="mt-3">No orders yet.</p><Link to="/shop" className="btn-primary mt-4 px-6 py-3">Start Shopping</Link></div>
      ) : orders.map((o) => (
        <div key={o.id} className="card mb-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div><p className="font-bold text-navy">Order {o.id}</p><p className="text-xs text-slate-500">{new Date(o.created_at.replace(' ', 'T') + 'Z').toLocaleString('en-IN')}</p></div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${color[o.status]}`}>{o.status}</span>
          </div>
          {o.items.map((i) => (
            <div key={i.id} className="flex items-center gap-3 py-3">
              <SmartImage src={i.image} alt={i.name} className="h-14 w-14 rounded-lg" />
              <p className="flex-1 text-sm font-medium">{i.name} x {i.quantity}</p><p className="text-sm">{rupee(i.price * i.quantity)}</p>
            </div>
          ))}
          <p className="border-t pt-3 text-right font-bold text-navy">Total: {rupee(o.total)}</p>
        </div>
      ))}
    </div>
  );
}

export function Profile() {
  const { user, logout } = useApp();
  return (
    <div className="container-x max-w-lg py-12">
      <div className="card space-y-3 p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-royal text-2xl font-bold text-white">{user.name[0]}</div>
        <h1 className="text-2xl font-bold text-navy">{user.name}</h1><p className="text-slate-600">{user.email}</p>
        <p className="text-sm text-slate-500">{user.created_at ? `Member since ${new Date(user.created_at.replace(' ', 'T') + 'Z').toLocaleDateString('en-IN')}` : 'NextShop member'}</p>
        <div className="flex gap-3 pt-2"><Link to="/orders" className="btn-primary">My Orders</Link><button className="btn-outline" onClick={logout}>Logout</button></div>
      </div>
    </div>
  );
}
