import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, Database, Brain, Target } from 'lucide-react';
import { api, rupee } from '../api.js';
import Spinner from '../components/Spinner.jsx';

const Stat = ({ label, value }) => <div className="card p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 break-all text-lg font-bold text-navy">{value}</p></div>;

export default function Insights() {
  const [d, setD] = useState(null);
  useEffect(() => { api('/recommend/insights').then(setD); }, []);
  if (!d) return <Spinner />;
  const max = Math.max(0.001, ...d.recommendations.map((r) => r.score));
  const flow = [[Activity, 'Customer Activity'], [Database, 'Session Tracking'], [Brain, 'Recommendation Algorithm'], [Target, 'Next Product Recommendation']];

  return (
    <div className="container-x space-y-8 py-10">
      <div><h1 className="text-3xl font-bold text-navy">Recommendation Insights</h1><p className="text-slate-500">See how NextShop predicts your next product.</p></div>

      <div className="card flex flex-col items-center gap-3 p-6 md:flex-row md:justify-between">
        {flow.map(([I, t], i) => (
          <div key={t} className="flex items-center gap-3">
            <div className="flex w-44 flex-col items-center rounded-2xl bg-sky p-4 text-center"><I className="h-6 w-6 text-royal" /><span className="mt-2 text-sm font-semibold text-navy">{t}</span></div>
            {i < 3 && <ArrowRight className="hidden text-royal md:block" />}
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Current Session ID" value={d.sessionId.slice(0, 14) + '...'} />
        <Stat label="Products viewed (this session)" value={d.productsViewed} />
        <Stat label="Last viewed product" value={d.lastViewed?.name || 'None yet'} />
        <Stat label="Total recorded interactions" value={`${d.totalInteractions} (${d.totalSessions} sessions)`} />
      </div>

      <div className="card p-6">
        <h2 className="mb-3 font-bold text-navy">Current Browsing Sequence</h2>
        {d.sequence.length === 0 ? <p className="text-sm text-slate-500">No products viewed yet. <Link to="/shop" className="font-semibold text-royal">Open a few products</Link> and come back.</p> : (
          <div className="flex flex-wrap items-center gap-2">
            {d.sequence.map((p, i) => <span key={i} className="flex items-center gap-2"><Link to={`/product/${p.id}`} className="rounded-full bg-sky px-3 py-1 text-sm font-medium text-navy">{p.name}</Link>{i < d.sequence.length - 1 && <ArrowRight className="h-4 w-4 text-slate-400" />}</span>)}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-4 font-bold text-navy">Top Recommended Products (score chart)</h2>
          <div className="space-y-3">
            {d.recommendations.map((r) => (
              <div key={r.id}>
                <div className="flex justify-between text-sm"><Link to={`/product/${r.id}`} className="font-medium">{r.name}</Link><span className="text-slate-500">{r.score} - {r.reason}</span></div>
                <div className="mt-1 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-royal" style={{ width: `${(r.score / max) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="mb-1 font-bold text-navy">Item-to-Item Transitions</h2>
          <p className="mb-4 text-sm text-slate-500">{d.lastViewed ? `After "${d.lastViewed.name}", people usually explore:` : 'View a product to see its transitions.'}</p>
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500"><tr><th className="pb-2">Next product</th><th>Weighted count</th><th>Probability</th></tr></thead>
            <tbody>{d.transitions.map((t) => <tr key={t.product.id} className="border-t"><td className="py-2">{t.product.name}</td><td>{t.count}</td><td className="font-semibold text-royal">{t.probability}%</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
