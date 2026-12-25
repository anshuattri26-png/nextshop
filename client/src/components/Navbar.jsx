import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Menu, Search, ShoppingBag, ShoppingCart, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Navbar() {
  const { user, cart, wishlist, logout } = useApp();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  const link = ({ isActive }) => `text-sm font-medium hover:text-royal ${isActive ? 'text-royal' : 'text-slate-700'}`;
  const search = (e) => { e.preventDefault(); nav(`/shop?search=${encodeURIComponent(q)}`); setOpen(false); };
  const Badge = ({ n }) => n > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-royal px-1.5 text-xs text-white">{n}</span>;

  const links = (
    <>
      <NavLink to="/" className={link} onClick={() => setOpen(false)}>Home</NavLink>
      <NavLink to="/shop" className={link} onClick={() => setOpen(false)}>Shop</NavLink>
      <NavLink to="/categories" className={link} onClick={() => setOpen(false)}>Categories</NavLink>
      <NavLink to="/orders" className={link} onClick={() => setOpen(false)}>My Orders</NavLink>
      <NavLink to="/insights" className={link} onClick={() => setOpen(false)}>Insights</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-navy">
          <span className="rounded-xl bg-royal p-1.5 text-white"><ShoppingBag className="h-5 w-5" /></span>Next<span className="text-royal">Shop</span>
        </Link>
        <nav className="ml-6 hidden items-center gap-6 lg:flex">{links}</nav>
        <form onSubmit={search} className="relative ml-auto hidden max-w-xs flex-1 md:block">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="input rounded-full bg-sky/60 pl-9" />
        </form>
        <div className="ml-auto flex items-center gap-4 md:ml-0">
          <Link to="/wishlist" className="relative text-slate-700 hover:text-royal" aria-label="Wishlist"><Heart className="h-5 w-5" /><Badge n={wishlist.length} /></Link>
          <Link to="/cart" className="relative text-slate-700 hover:text-royal" aria-label="Cart"><ShoppingCart className="h-5 w-5" /><Badge n={count} /></Link>
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/profile" className="btn-outline hidden px-3 py-1.5 sm:inline-flex"><User className="h-4 w-4" />{user.name.split(' ')[0]}</Link>
              <button onClick={() => { logout(); nav('/'); }} className="text-slate-600 hover:text-royal" aria-label="Logout"><LogOut className="h-5 w-5" /></button>
            </div>
          ) : <Link to="/login" className="btn-primary px-4 py-1.5">Login</Link>}
          <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <div className="container-x flex flex-col gap-3 pb-4 lg:hidden">
          <form onSubmit={search}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="input" /></form>
          {links}
        </div>
      )}
    </header>
  );
}
