import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import SmartImage from './SmartImage.jsx';
import { useApp } from '../context/AppContext.jsx';
import { rupee } from '../api.js';

export default function ProductCard({ p, badge }) {
  const { addToCart, toggleWishlist, inWishlist } = useApp();
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
  const liked = inWishlist(p.id);
  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative">
        <Link to={`/product/${p.id}`}><SmartImage src={p.image} alt={p.name} className="h-52 w-full" /></Link>
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-royal px-2.5 py-1 text-xs font-semibold text-white">{off}% OFF</span>}
        <button onClick={() => toggleWishlist(p.id)} aria-label="Wishlist" className="absolute right-3 top-3 rounded-full bg-white p-2 shadow hover:scale-105">
          <Heart className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : 'text-slate-500'}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-royal">{p.category}</p>
        <Link to={`/product/${p.id}`} className="mt-1 line-clamp-2 font-semibold text-navy hover:text-royal">{p.name}</Link>
        <div className="mt-1 flex items-center gap-1 text-sm text-slate-600"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{p.rating}</div>
        {badge && <p className="mt-1 text-xs text-slate-500">{badge}</p>}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-navy">{rupee(p.price)}</span>
          {off > 0 && <span className="text-sm text-slate-400 line-through">{rupee(p.mrp)}</span>}
        </div>
        <button onClick={() => addToCart(p.id)} className="btn-primary mt-3 w-full"><ShoppingCart className="h-4 w-4" />Add to Cart</button>
      </div>
    </div>
  );
}

export function Section({ title, subtitle, children, action }) {
  return (
    <section className="container-x py-10">
      <div className="mb-6 flex items-end justify-between">
        <div><h2 className="text-2xl font-bold text-navy">{title}</h2>{subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

export const Grid = ({ children }) => <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
