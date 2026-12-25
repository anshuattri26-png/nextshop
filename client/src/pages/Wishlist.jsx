import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { rupee } from '../api.js';
import SmartImage from '../components/SmartImage.jsx';

export default function Wishlist() {
  const { wishlist, toggleWishlist, moveToCart } = useApp();
  if (!wishlist.length) return (
    <div className="container-x py-24 text-center"><Heart className="mx-auto h-14 w-14 text-slate-300" />
      <h1 className="mt-4 text-2xl font-bold text-navy">Your wishlist is empty</h1>
      <Link to="/shop" className="btn-primary mt-6 px-6 py-3">Browse Products</Link></div>
  );
  return (
    <div className="container-x py-10">
      <h1 className="mb-6 text-3xl font-bold text-navy">My Wishlist</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {wishlist.map((p) => (
          <div key={p.id} className="card overflow-hidden">
            <Link to={`/product/${p.id}`}><SmartImage src={p.image} alt={p.name} className="h-48 w-full" /></Link>
            <div className="space-y-2 p-4">
              <p className="font-semibold text-navy">{p.name}</p><p className="font-bold">{rupee(p.price)}</p>
              <button className="btn-primary w-full" onClick={() => moveToCart(p.id)}><ShoppingCart className="h-4 w-4" />Move to Cart</button>
              <button className="btn w-full text-red-500" onClick={() => toggleWishlist(p.id)}><Trash2 className="h-4 w-4" />Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
