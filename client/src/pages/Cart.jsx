import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { rupee } from '../api.js';
import SmartImage from '../components/SmartImage.jsx';

export default function Cart() {
  const { cart, updateQty, removeFromCart, user, notify } = useApp();
  const nav = useNavigate();
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const checkout = () => { if (!user) notify('Please log in to checkout', 'error'); nav('/checkout'); };

  if (!cart.length) return (
    <div className="container-x py-24 text-center">
      <ShoppingCart className="mx-auto h-14 w-14 text-slate-300" />
      <h1 className="mt-4 text-2xl font-bold text-navy">Your cart is empty</h1>
      <Link to="/shop" className="btn-primary mt-6 px-6 py-3">Continue Shopping</Link>
    </div>
  );

  return (
    <div className="container-x grid gap-8 py-10 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-3xl font-bold text-navy">Shopping Cart</h1>
        {cart.map((i) => (
          <div key={i.id} className="card flex gap-4 p-4">
            <Link to={`/product/${i.id}`}><SmartImage src={i.image} alt={i.name} className="h-24 w-24 rounded-xl" /></Link>
            <div className="flex-1">
              <Link to={`/product/${i.id}`} className="font-semibold text-navy">{i.name}</Link>
              <p className="text-sm text-slate-500">{rupee(i.price)} each</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded-full border border-slate-300">
                  <button className="p-1.5" aria-label="Decrease" onClick={() => i.quantity > 1 && updateQty(i.id, i.quantity - 1)}><Minus className="h-4 w-4" /></button>
                  <span className="w-7 text-center text-sm">{i.quantity}</span>
                  <button className="p-1.5" aria-label="Increase" onClick={() => updateQty(i.id, i.quantity + 1)}><Plus className="h-4 w-4" /></button>
                </div>
                <button onClick={() => removeFromCart(i.id)} className="flex items-center gap-1 text-sm text-red-500"><Trash2 className="h-4 w-4" />Remove</button>
              </div>
            </div>
            <p className="font-bold text-navy">{rupee(i.price * i.quantity)}</p>
          </div>
        ))}
      </div>
      <aside className="card h-fit space-y-3 p-6">
        <h2 className="text-lg font-bold text-navy">Order Summary</h2>
        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{rupee(total)}</span></div>
        <div className="flex justify-between text-sm"><span>Delivery</span><span className="text-green-600">Free</span></div>
        <div className="flex justify-between border-t pt-3 text-lg font-bold text-navy"><span>Total</span><span>{rupee(total)}</span></div>
        <button onClick={checkout} className="btn-primary w-full py-3">Proceed to Checkout</button>
        <Link to="/shop" className="btn-outline w-full py-3">Continue Shopping</Link>
      </aside>
    </div>
  );
}
