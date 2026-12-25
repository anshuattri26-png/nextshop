import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, ShoppingCart, Star, CheckCircle2, XCircle } from 'lucide-react';
import { api, rupee } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import ProductCard, { Grid, Section } from '../components/ProductCard.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Spinner from '../components/Spinner.jsx';

export default function ProductDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { addToCart, toggleWishlist, inWishlist, notify } = useApp();
  const [p, setP] = useState(null);
  const [qty, setQty] = useState(1);
  const [together, setTogether] = useState([]);
  const [next, setNext] = useState([]);

  useEffect(() => {
    setP(null); setQty(1);
    // 1) load product, 2) RECORD the view in the session, 3) ask the engine for recommendations
    api('/products/' + id)
      .then(async (prod) => {
        setP(prod);
        await api('/track', { method: 'POST', body: { productId: prod.id, type: 'view' } });
        setTogether(await api('/recommend/together/' + id));
        setNext(await api('/recommend/next/' + id));
      })
      .catch(() => { notify('Product not found', 'error'); nav('/shop'); });
  }, [id]);

  if (!p) return <Spinner />;
  const off = Math.round(((p.mrp - p.price) / p.mrp) * 100);
  const buyNow = async () => { await addToCart(p.id, qty); nav('/checkout'); };

  return (
    <>
      <div className="container-x grid gap-10 py-10 md:grid-cols-2">
        <SmartImage src={p.image} alt={p.name} className="h-96 w-full rounded-3xl shadow-md md:h-[30rem]" />
        <div>
          <p className="text-sm font-semibold text-royal">{p.category}</p>
          <h1 className="mt-1 text-3xl font-bold text-navy">{p.name}</h1>
          <div className="mt-2 flex items-center gap-1"><Star className="h-5 w-5 fill-amber-400 text-amber-400" /><span className="font-medium">{p.rating}</span></div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-navy">{rupee(p.price)}</span>
            <span className="text-slate-400 line-through">{rupee(p.mrp)}</span>
            <span className="rounded-full bg-sky px-2 py-0.5 text-sm font-semibold text-royal">{off}% off</span>
          </div>
          <p className="mt-4 text-slate-600">{p.description}</p>
          <p className={`mt-4 flex items-center gap-2 text-sm font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {p.stock > 0 ? <><CheckCircle2 className="h-4 w-4" />In stock ({p.stock} available)</> : <><XCircle className="h-4 w-4" />Out of stock</>}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="text-sm font-medium">Quantity</span>
            <div className="flex items-center rounded-full border border-slate-300">
              <button className="p-2" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center">{qty}</span>
              <button className="p-2" onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="btn-outline px-6 py-3" onClick={() => addToCart(p.id, qty)}><ShoppingCart className="h-4 w-4" />Add to Cart</button>
            <button className="btn-primary px-6 py-3" onClick={buyNow}>Buy Now</button>
            <button className="btn border border-slate-300 px-4 py-3" onClick={() => toggleWishlist(p.id)} aria-label="Wishlist">
              <Heart className={`h-4 w-4 ${inWishlist(p.id) ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {together.length > 0 && <Section title="Customers Also Explored" subtitle="Products that appear in the same browsing sessions as this one">
        <Grid>{together.map((x) => <ProductCard key={x.id} p={x} />)}</Grid></Section>}
      <Section title="Recommended Next Products" subtitle="Predicted from item-to-item transitions and your current session">
        <Grid>{next.map((x) => <ProductCard key={x.id} p={x} badge={x.score > 0 ? `Next-item score ${x.score}` : 'Popular fallback'} />)}</Grid>
      </Section>
    </>
  );
}
