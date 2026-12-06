import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { publicApi, extractErrorMessage } from '../../services/api';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await publicApi.subscribe(email.trim());
      setStatus({ type: 'success', text: res.message || 'Subscribed to Voyager updates!' });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: extractErrorMessage(err, 'Subscription failed.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-10 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white mb-4">
              <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">VOYAGER</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Design your journey with complete freedom. Choose your destination, accommodation, dining, experiences, and transportation with transparent pricing.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/destinations" className="hover:text-white transition-colors">Destinations</Link></li>
              <li><Link to="/plan-trip" className="hover:text-white transition-colors">Plan a Trip</Link></li>
              <li><Link to="/group-trips" className="hover:text-white transition-colors">Group Trips</Link></li>
              <li><Link to="/hotels" className="hover:text-white transition-colors">Hotels</Link></li>
              <li><Link to="/activities" className="hover:text-white transition-colors">Activities</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-4">Newsletter</h4>
            <p className="text-sm text-slate-400 mb-3">Get seasonal destination guides and curated travel ideas.</p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-3.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white flex items-center justify-center disabled:opacity-50"
                aria-label="Subscribe"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
            {status.text && (
              <p className={`mt-2 text-xs flex items-center gap-1.5 ${status.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                {status.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
                {status.text}
              </p>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 Voyager Trip Management System. All rights reserved.</p>
          <p>Transparent Trip Planning &amp; Booking Platform</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
