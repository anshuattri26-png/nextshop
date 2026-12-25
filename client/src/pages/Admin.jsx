import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Spinner from '../components/Spinner.jsx';

export default function Admin() {
  const [s, setS] = useState(null);
  useEffect(() => { api('/admin/stats').then(setS); }, []);
  if (!s) return <Spinner />;
  const stats = [['Registered users', s.users], ['Products', s.products], ['Orders', s.orders], ['Browsing interactions', s.interactions], ['Support messages', s.supportMessages]];
  const List = ({ title, rows, key2, unit }) => (
    <div className="card p-6"><h2 className="mb-3 font-bold text-navy">{title}</h2>
      {rows.map((r, i) => <div key={r.id} className="flex justify-between border-t py-2 text-sm"><span>{i + 1}. {r.name}</span><span className="font-semibold text-royal">{r[key2]} {unit}</span></div>)}</div>
  );
  return (
    <div className="container-x space-y-8 py-10">
      <h1 className="text-3xl font-bold text-navy">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{stats.map(([l, v]) => <div key={l} className="card p-5"><p className="text-xs text-slate-500">{l}</p><p className="text-3xl font-bold text-navy">{v}</p></div>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <List title="Most Viewed Products" rows={s.mostViewed} key2="views" unit="views" />
        <List title="Most Recommended Products" rows={s.mostRecommended} key2="times" unit="times" />
      </div>
    </div>
  );
}
