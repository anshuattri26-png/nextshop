import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, ShoppingBag, Twitter, Youtube } from 'lucide-react';

export default function Footer() {
  const h = 'mb-3 font-semibold text-white';
  const a = 'block text-sm text-blue-100 hover:text-white';
  return (
    <footer className="mt-16 bg-navy text-blue-100">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xl font-extrabold text-white"><ShoppingBag className="h-5 w-5" />NextShop</div>
          <p className="text-sm">Smart Shopping. Smarter Recommendations. A B.Tech project on session-based next-item recommendation.</p>
          <div className="mt-4 flex gap-3">{[Facebook, Instagram, Twitter, Youtube].map((I, i) => <a key={i} href="#" className="rounded-full bg-white/10 p-2 hover:bg-royal"><I className="h-4 w-4" /></a>)}</div>
        </div>
        <div><h4 className={h}>About NextShop</h4><Link className={a} to="/support">About Us</Link><Link className={a} to="/insights">Recommendation Insights</Link><Link className={a} to="/admin">Admin Dashboard</Link></div>
        <div><h4 className={h}>Customer Support</h4><Link className={a} to="/support">Contact Us</Link><Link className={a} to="/support#faq">FAQs</Link><Link className={a} to="/orders">Track Orders</Link></div>
        <div><h4 className={h}>Legal</h4><Link className={a} to="/support#faq">Privacy Policy</Link><Link className={a} to="/support#faq">Terms and Conditions</Link>
          <p className="mt-3 flex items-center gap-2 text-sm"><Mail className="h-4 w-4" />support@nextshop.com</p></div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">&copy; 2026 NextShop - Educational demo project. No real payments are processed.</div>
    </footer>
  );
}
