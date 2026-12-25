import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../api.js';
import ProductCard, { Grid } from '../components/ProductCard.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || '';
  const [cats, setCats] = useState([]);
  const [products, setProducts] = useState(null);
  const [text, setText] = useState(search);

  useEffect(() => { api('/categories').then(setCats); }, []);
  useEffect(() => { setText(search); }, [search]);
  useEffect(() => {
    setProducts(null);
    api(`/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&sort=${sort}`).then(setProducts);
  }, [search, category, sort]);

  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p); };

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-bold text-navy">Shop</h1>
      <div className="mt-5 flex flex-col gap-3 md:flex-row">
        <form onSubmit={(e) => { e.preventDefault(); set('search', text); }} className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search products" value={text} onChange={(e) => setText(e.target.value)} />
        </form>
        <select className="input md:w-52" value={category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.id}>{c.name}</option>)}
        </select>
        <select className="input md:w-52" value={sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="">Sort: Featured</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Rating: High to Low</option>
        </select>
      </div>
      <p className="mt-4 text-sm text-slate-500">{products ? `${products.length} products` : ''}</p>
      <div className="mt-4">
        {!products ? <Spinner /> : products.length === 0 ? <p className="py-20 text-center text-slate-500">No products match your search.</p>
          : <Grid>{products.map((p) => <ProductCard key={p.id} p={p} />)}</Grid>}
      </div>
    </div>
  );
}

export function Categories() {
  const [cats, setCats] = useState([]);
  useEffect(() => { api('/categories').then(setCats); }, []);
  return (
    <div className="container-x py-8">
      <h1 className="mb-6 text-3xl font-bold text-navy">Categories</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <Link key={c.id} to={`/shop?category=${encodeURIComponent(c.name)}`} className="group relative overflow-hidden rounded-2xl shadow">
            <SmartImage src={c.image} alt={c.name} className="h-56 w-full transition group-hover:scale-105" />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy/80 to-transparent p-5 text-xl font-bold text-white">{c.name}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
