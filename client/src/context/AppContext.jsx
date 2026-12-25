import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

// Global state: logged-in user, cart, wishlist and toast messages.
const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState(null);
  const [ready, setReady] = useState(false);

  const notify = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 2600); };
  const refresh = async () => { setCart(await api('/cart')); setWishlist(await api('/wishlist')); };

  useEffect(() => {
    api('/auth/me').then((r) => setUser(r.user)).catch(() => {})
      .then(refresh).catch(() => {}).finally(() => setReady(true));
  }, []);

  const run = async (fn, okMsg) => {
    try { await fn(); if (okMsg) notify(okMsg); } catch (e) { notify(e.message, 'error'); }
  };

  const addToCart = (id, quantity = 1) => run(async () => setCart(await api('/cart', { method: 'POST', body: { productId: id, quantity } })), 'Added to cart');
  const updateQty = (id, quantity) => run(async () => setCart(await api('/cart/' + id, { method: 'PATCH', body: { quantity } })));
  const removeFromCart = (id) => run(async () => setCart(await api('/cart/' + id, { method: 'DELETE' })), 'Removed from cart');
  const inWishlist = (id) => wishlist.some((p) => p.id === id);
  const toggleWishlist = (id) => run(async () => {
    if (inWishlist(id)) { setWishlist(await api('/wishlist/' + id, { method: 'DELETE' })); notify('Removed from wishlist'); }
    else { setWishlist(await api('/wishlist', { method: 'POST', body: { productId: id } })); notify('Added to wishlist'); }
  });
  const moveToCart = (id) => run(async () => {
    await api('/cart', { method: 'POST', body: { productId: id } });
    setWishlist(await api('/wishlist/' + id, { method: 'DELETE' })); setCart(await api('/cart'));
  }, 'Moved to cart');

  const authenticate = async (path, body) => { const r = await api('/auth/' + path, { method: 'POST', body }); setUser(r.user); await refresh(); return r.user; };
  const logout = async () => { await api('/auth/logout', { method: 'POST' }); setUser(null); await refresh(); notify('Logged out'); };

  const value = { user, cart, wishlist, ready, notify, refresh, addToCart, updateQty, removeFromCart, inWishlist, toggleWishlist, moveToCart, authenticate, logout };
  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3 text-sm font-medium text-white shadow-lg ${toast.type === 'error' ? 'bg-red-600' : 'bg-navy'}`}>
          {toast.msg}
        </div>
      )}
    </Ctx.Provider>
  );
}
