import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Truck, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';
import ProductCard, { Grid, Section } from '../components/ProductCard.jsx';
import SmartImage from '../components/SmartImage.jsx';
import Spinner from '../components/Spinner.jsx';

export default function Home() {
  const [cats, setCats] = useState([]);
  const [trending, setTrending] = useState(null);
  const [forYou, setForYou] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api('/categories').then(setCats);
    api('/recommend/trending').then(setTrending);
    api('/recommend/for-you').then(setForYou);
    api('/recommend/recent').then(setRecent);
  }, []);

  return (
    <>
      <section className="bg-gradient-to-br from-sky via-white to-sky">
        <div className="container-x grid items-center gap-8 py-14 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-royal shadow-sm"><Sparkles className="h-4 w-4" />Smart Shopping. Smarter Recommendations.</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight text-navy md:text-5xl">Discover Products You'll Love</h1>
            <p className="mt-4 max-w-md text-lg text-slate-600">Experience smarter shopping with personalized product recommendations.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary px-6 py-3">Start Shopping <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/shop?sort=rating" className="btn-outline px-6 py-3">Explore Products</Link>
            </div>
            <div className="mt-8 flex gap-6 text-sm text-slate-600">
              <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-royal" />Fast delivery</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-royal" />Secure demo checkout</span>
            </div>
          </div>
          <SmartImage src="https://loremflickr.com/900/700/shopping,store?lock=77" alt="Shopping" className="h-72 w-full rounded-3xl shadow-xl md:h-96" />
        </div>
      </section>

      <Section title="Featured Categories" subtitle="Browse by what you love">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {cats.map((c) => (
            <Link key={c.id} to={`/shop?category=${encodeURIComponent(c.name)}`} className="group relative overflow-hidden rounded-2xl shadow-sm">
              <SmartImage src={c.image} alt={c.name} className="h-36 w-full transition group-hover:scale-105" />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy/80 to-transparent p-3 text-sm font-semibold text-white">{c.name}</div>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="Trending Products" subtitle="Most explored by shoppers right now" action={<Link to="/shop" className="text-sm font-semibold text-royal">View all</Link>}>
        {!trending ? <Spinner /> : <Grid>{trending.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</Grid>}
      </Section>

      <Section title="Recommended For You" subtitle="Based on your current browsing session - view a few products and watch this change">
        {forYou.length === 0 ? <Spinner /> : <Grid>{forYou.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} badge={p.score > 0 ? `Match score ${p.score}` : 'Popular pick'} />)}</Grid>}
      </Section>

      {recent.length > 0 && (
        <Section title="Recently Viewed" subtitle="Products you opened lately">
          <Grid>{recent.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</Grid>
        </Section>
      )}
    </>
  );
}
