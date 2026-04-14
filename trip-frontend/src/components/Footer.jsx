import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, ChevronRight, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const Footer = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const handleSubscribe = async () => {
    if (!email) return;
    setStatus('loading');
    try {
      await axios.post('http://localhost:8080/api/subscribers', { email });
      setStatus('success');
      setMsg('Subscribed successfully!');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMsg(err.response?.data?.message || 'Subscription failed');
    }
  };

  return (
    <footer className="bg-gray-900 text-white pt-24 pb-12 relative overflow-hidden">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-blue-600/10 rounded-full blur-[120px] -mr-40 -mt-40 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-20">

          {/* LEFT: Branding & About */}
          <div className="md:col-span-12 lg:col-span-5">
            <div className="flex items-center gap-3 mb-8 group cursor-pointer" onClick={() => navigate('/')}>
               <div className="w-12 h-12 bg-[#0A66C2] rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-[10deg]">
                  <Globe className="w-7 h-7 text-white" />
               </div>
               <h3 className="text-3xl font-black tracking-tighter uppercase">VOYAGER</h3>
            </div>
            <p className="text-gray-400 font-medium text-lg leading-relaxed mb-10 max-w-md">
               Crafting extraordinary journeys for the modern traveler. We blend high-end logistics with authentic local experiences to create stories that last a lifetime.
            </p>
            
            {/* Trust Badge */}
            <div className="flex items-center gap-4 pt-4 border-t border-white/5 w-fit">
               <div>
                  <p className="text-2xl font-black text-blue-400 leading-none mb-1">1,000+</p>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Global Explorers</p>
               </div>
            </div>
          </div>

          {/* CENTER & RIGHT: Links */}
          <div className="md:col-span-4 lg:col-span-2">
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-500 mb-10">Navigation</h4>
            <ul className="space-y-4">
              {[
                { label: 'Home', path: '/' },
                { label: 'Trips', path: '/trips' },
                { label: 'Hotels', path: '/hotels' },
                { label: 'Activity Hub', path: '/activities' },
                { label: 'Food & Dining', path: '/food' }
              ].map(link => (
                <li key={link.label}>
                  <button 
                      onClick={() => navigate(link.path)} 
                      className="text-gray-400 text-sm font-bold hover:text-white transition-all hover:translate-x-1 flex items-center group"
                  >
                      <ChevronRight className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-all -ml-5 group-hover:ml-0 mr-3" />
                      {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 lg:col-span-2">
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-500 mb-10">Company</h4>
            <ul className="space-y-4">
              {[
                { label: 'Our Story', path: '/about' },
                { label: 'Reach Out', path: '/contact' },
                { label: 'Privacy Policy', path: '/privacy' },
                { label: 'Terms of Service', path: '/terms' }
              ].map(link => (
                <li key={link.label}>
                  <button 
                      onClick={() => navigate(link.path)} 
                      className="text-gray-400 text-sm font-bold hover:text-white transition-all hover:translate-x-1 flex items-center group"
                  >
                      <ChevronRight className="w-3 h-3 text-blue-500 opacity-0 group-hover:opacity-100 transition-all -ml-5 group-hover:ml-0 mr-3" />
                      {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 lg:col-span-3">
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-blue-500 mb-10">Newsletter</h4>
            <p className="text-gray-400 text-sm font-medium mb-6 leading-relaxed">Join our insider list for exclusive itineraries and seasonal travel gems.</p>
            <div className="flex flex-col gap-3">
               <div className="relative group">
                  <input 
                      type="email" 
                      placeholder="your@email.com" 
                      value={email}
                      onChange={(e) => {
                          setEmail(e.target.value);
                          if (status === 'error' || status === 'success') {
                              setStatus('idle');
                              setMsg('');
                          }
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:bg-white/10 focus:border-blue-500 transition-all font-bold placeholder:text-gray-600 pr-14"
                  />
                  <button 
                      onClick={handleSubscribe}
                      disabled={status === 'loading' || status === 'success'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : status === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </button>
               </div>
               {msg ? (
                 <p className={`text-[10px] font-bold uppercase tracking-widest text-center ${status === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                   {msg}
                 </p>
               ) : (
                 <p className="text-[9px] font-bold text-gray-600 uppercase tracking-widest text-center">Unsubscribe anytime. Guaranteed.</p>
               )}
            </div>
          </div>

        </div>

        {/* BOTTOM: Legal & Social */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-12">
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em]">
                  © 2026 Voyager Trip Management System · All Rights Reserved
              </p>
              <div className="flex items-center gap-8">
                 <button onClick={() => navigate('/privacy')} className="text-[10px] text-gray-600 font-black uppercase tracking-widest hover:text-gray-400 transition-colors">Cookie Policy</button>
                 <button onClick={() => navigate('/contact')} className="text-[10px] text-gray-600 font-black uppercase tracking-widest hover:text-gray-400 transition-colors">Safety Guides</button>
              </div>
          </div>
          
          <div className="flex items-center gap-4">
              {[
                { icon: 'in', color: 'hover:bg-[#0A66C2]' },
                { icon: 'ig', color: 'hover:bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]' },
                { icon: 'x', color: 'hover:bg-black' },
                { icon: 'fb', color: 'hover:bg-[#1877F2]' }
              ].map(social => (
                  <button key={social.icon} className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-[11px] font-black uppercase tracking-widest text-gray-400 transition-all duration-500 hover:text-white hover:-translate-y-2 border border-white/5 ${social.color} hover:border-transparent shadow-xl ring-0 hover:ring-8 ring-blue-500/10`}>
                     {social.icon}
                  </button>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
