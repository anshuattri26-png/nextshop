import { Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Protected from './components/Protected.jsx';
import Home from './pages/Home.jsx';
import Shop, { Categories } from './pages/Shop.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Auth from './pages/Auth.jsx';
import Cart from './pages/Cart.jsx';
import Checkout, { OrderConfirmation } from './pages/Checkout.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Orders, { Profile } from './pages/Orders.jsx';
import Support from './pages/Support.jsx';
import Insights from './pages/Insights.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/order-confirmation/:id" element={<Protected><OrderConfirmation /></Protected>} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="/support" element={<Support />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<p className="container-x py-24 text-center text-xl">Page not found</p>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
