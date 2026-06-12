import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin, ChevronRight, ArrowRight, Star, Clock,
  Users, Search, Calendar, ChevronDown,
  Compass, Building, Utensils, Activity, Globe
} from 'lucide-react';
import Footer from '../components/Footer';
import ExploreCategories from '../components/ExploreCategories';
import { fetchTrips } from '../services/api';

// ── India-only destination list ──
const INDIA_DESTINATIONS = [
  'Goa', 'Manali', 'Shimla', 'Darjeeling', 'Kashmir', 'Ladakh', 'Leh',
  'Rishikesh', 'Uttarakhand', 'Kerala', 'Munnar', 'Alleppey', 'Jaipur',
  'Udaipur', 'Rajasthan', 'Agra', 'Varanasi', 'Andaman', 'Mumbai', 'Delhi',
  'Coorg', 'Ooty', 'Mysore', 'Puducherry', 'Hampi', 'Ranthambore',
  'Jodhpur', 'Jaisalmer', 'Kolkata', 'Amritsar', 'Spiti Valley',
];

// ── Autocomplete Input ──
const DestinationInput = ({ placeholder, icon, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [filtered, setFiltered] = useState(INDIA_DESTINATIONS);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    setFiltered(
      val.trim() === ''
        ? INDIA_DESTINATIONS
        : INDIA_DESTINATIONS.filter(d => d.toLowerCase().includes(val.toLowerCase()))
    );
    setOpen(true);
  };

  const handleFocus = () => {
    setFiltered(
      value.trim() === ''
        ? INDIA_DESTINATIONS
        : INDIA_DESTINATIONS.filter(d => d.toLowerCase().includes(value.toLowerCase()))
    );
    setOpen(true);
  };

  const handleSelect = (dest) => {
    onChange(dest);
    setOpen(false);
  };

  return (
    <div className="relative flex-1 min-w-0" ref={ref}>
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="text-[#0A66C2] shrink-0">{icon}</span>
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none"
        />
        {value && (
          <button onClick={() => { onChange(''); setFiltered(INDIA_DESTINATIONS); setOpen(true); }}
            className="text-gray-300 hover:text-gray-500 text-xs shrink-0">✕</button>
        )}
      </div>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[200] overflow-hidden">
          <div className="max-h-52 overflow-y-auto">
            {filtered.length > 0 ? filtered.map((d) => (
              <button key={d}
                onMouseDown={() => handleSelect(d)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-blue-50 hover:text-[#0A66C2] transition-colors text-left">
                <MapPin className="w-3 h-3 text-gray-300 shrink-0" /> {d}
              </button>
            )) : (
              <button onMouseDown={() => handleSelect(value)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0A66C2] hover:bg-blue-50 text-left">
                <Search className="w-3 h-3 shrink-0" /> Search &quot;{value}&quot;
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Section Header ──
const SectionHeader = ({ eyebrow, title, subtitle, cta, onCta }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0A66C2] mb-2">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">{title}</h2>
      {subtitle && <p className="text-gray-500 mt-2 text-sm font-medium max-w-xl">{subtitle}</p>}
    </div>
    {cta && (
      <button onClick={onCta}
        className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-[#0A66C2] border border-blue-200 bg-blue-50 hover:bg-[#0A66C2] hover:text-white px-5 py-2.5 rounded-xl transition-all whitespace-nowrap self-start md:self-auto">
        {cta} <ChevronRight className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

const EXPLORE_CARDS = [
  { title: 'Trips', desc: 'Discover curated trips based on your interests', icon: <Compass className="w-7 h-7" />, color: 'bg-blue-50 text-[#0A66C2]', path: '/trips' },
  { title: 'Hotels', desc: 'Find comfortable stays for your journey', icon: <Building className="w-7 h-7" />, color: 'bg-indigo-50 text-indigo-600', path: '/hotels' },
  { title: 'Food', desc: 'Experience local cuisines and dining', icon: <Utensils className="w-7 h-7" />, color: 'bg-orange-50 text-orange-500', path: '/food' },
  { title: 'Activities', desc: 'Add exciting experiences to your trip', icon: <Activity className="w-7 h-7" />, color: 'bg-emerald-50 text-emerald-600', path: '/activities' },
];

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse h-72 shadow-sm">
    <div className="h-40 bg-gray-100 rounded-xl mb-4" />
    <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
    <div className="h-3 bg-gray-100 rounded w-1/2" />
  </div>
);

const Home = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [tripType, setTripType] = useState('');
  const [visibleSections, setVisibleSections] = useState({});
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    fetchTrips().then(d => setTrips(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingTrips(false));

    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) setVisibleSections(prev => ({ ...prev, [e.target.id]: true }));
      }),
      { threshold: 0.1 }
    );
    ['explore-section', 'trips-section', 'categories-section'].forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (to) params.set('destination', to);
    if (from) params.set('from', from);
    if (date) params.set('date', date);
    if (tripType) params.set('type', tripType);
    navigate(`/trips?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-outfit">

      {/* ── 1. HERO ── */}
      <section className="relative w-full -mt-20 z-40 overflow-visible">
        {/* Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div
            className="bg-cover bg-center bg-no-repeat h-full w-full"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#1b2f4c]/90 via-[#1b2f4c]/50 to-transparent" />
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 min-h-screen pt-44 pb-20 flex flex-col justify-center items-start">
          {/* Badge */}
          <div className="inline-block py-1 px-3 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[10px] font-bold tracking-widest uppercase mb-5 shadow-sm">
            Curated Indian Destinations
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-[4.5rem] font-black text-white leading-[1.05] tracking-tight mb-6 max-w-3xl">
            Plan Your <span className="text-yellow-500">Perfect</span><br />Trip.
          </h1>
          <p className="text-lg text-gray-300 font-light leading-relaxed max-w-xl mb-10">
            Experience India's most breathtaking landscapes with personalized itineraries crafted by experts. Your next story starts here.
          </p>

          {/* ── COMPACT SEARCH CARD ── */}
          <div className="relative z-[100] w-full max-w-3xl">
            <div className="bg-white rounded-2xl shadow-2xl shadow-black/20 overflow-visible">
              {/* Main row */}
              <div className="flex flex-col sm:flex-row items-stretch divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
                {/* FROM */}
                <DestinationInput
                  placeholder="From city..."
                  icon={<MapPin className="w-4 h-4" />}
                  value={from}
                  onChange={setFrom}
                />

                {/* TO */}
                <DestinationInput
                  placeholder="To destination..."
                  icon={<Globe className="w-4 h-4" />}
                  value={to}
                  onChange={setTo}
                />

                {/* DATE */}
                <div className="flex items-center gap-2 px-3 py-2.5 min-w-[140px]">
                  <Calendar className="w-4 h-4 text-[#0A66C2] shrink-0" />
                  <input type="date" value={date} onChange={e => setDate(e.target.value)}
                    className="bg-transparent text-sm font-semibold text-gray-700 focus:outline-none w-full cursor-pointer" />
                </div>

                {/* TYPE */}
                <div className="flex items-center gap-1 px-3 py-2.5 min-w-[120px]">
                  <ChevronDown className="w-4 h-4 text-[#0A66C2] shrink-0" />
                  <select value={tripType} onChange={e => setTripType(e.target.value)}
                    className="bg-transparent text-sm font-semibold text-gray-700 focus:outline-none appearance-none cursor-pointer w-full">
                    <option value="">Type</option>
                    <option value="adventure">Adventure</option>
                    <option value="family">Family</option>
                    <option value="college">College</option>
                    <option value="trekking">Trekking</option>
                    <option value="seasonal">Seasonal</option>
                  </select>
                </div>

                {/* BUTTON */}
                <button onClick={handleSearch}
                  className="bg-[#0A66C2] hover:bg-[#004182] text-white px-6 py-2.5 m-1.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 shadow-lg shadow-blue-200 whitespace-nowrap">
                  <Search className="w-3.5 h-3.5" /> Search Trips
                </button>
              </div>

              {/* Quick chips */}
              <div className="flex flex-wrap items-center gap-2 px-3 pb-2.5 pt-0.5 border-t border-gray-50">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Popular:</span>
                {['Goa', 'Manali', 'Kerala', 'Rajasthan', 'Ladakh'].map(d => (
                  <button key={d} onClick={() => setTo(d)}
                    className="text-[10px] font-bold text-[#0A66C2] bg-blue-50 hover:bg-[#0A66C2] hover:text-white px-2.5 py-0.5 rounded-full transition-colors">
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>


        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none z-10" />
      </section>

      {/* ── 2. WHAT YOU CAN EXPLORE ── */}
      <section
        id="explore-section"
        className={`py-24 px-6 md:px-12 max-w-7xl mx-auto w-full relative transition-all duration-1000 ${visibleSections['explore-section'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-transparent to-transparent -z-10 pointer-events-none" />

        <SectionHeader
          eyebrow="Platform Features"
          title="What You Can Explore"
          subtitle="Navigate seamlessly through our platform's core offerings to build your perfect journey."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {EXPLORE_CARDS.map((cat, idx) => (
            <button key={cat.title} onClick={() => navigate(cat.path)}
              className="group relative bg-white/40 backdrop-blur-md rounded-[2.5rem] p-10 border border-white/60 hover:border-blue-200 hover:bg-white/80 hover:shadow-[0_22px_70px_4px_rgba(10,102,194,0.1)] hover:-translate-y-2 transition-all duration-500 text-left flex flex-col items-start gap-6 h-full shadow-sm">
              <div className={`w-16 h-16 ${cat.color} rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-inner`}>
                {cat.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">{cat.title}</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">{cat.desc}</p>
              </div>
              <div className="flex items-center gap-2 text-[#0A66C2] font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-500">
                Explore Now <ArrowRight className="w-3.5 h-3.5" />
              </div>
              <span className="absolute top-8 right-10 text-4xl font-black text-gray-900/5 group-hover:text-blue-500/10 transition-colors pointer-events-none">
                0{idx + 1}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── 3. EXPLORE CATEGORIES ── */}
      <section id="categories-section"
        className={`transition-all duration-1000 ${visibleSections['categories-section'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <ExploreCategories />
      </section>

      {/* ── 4. FEATURED TRIPS ── */}
      <section
        id="trips-section"
        className={`py-24 px-6 md:px-12 bg-white w-full transition-all duration-1000 ${visibleSections['trips-section'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      >
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="Handpicked for You"
            title="Featured Trips"
            subtitle="Popular curated journeys loved by thousands of travellers."
            cta="View All Trips"
            onCta={() => navigate('/trips')}
          />

          {loadingTrips ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <Compass className="w-12 h-12 text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium text-sm">No trips found. Make sure your backend is running.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {trips.map(trip => (
                <div key={trip.tripId}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-500 flex flex-col h-full">
                  <div className="relative h-48 overflow-hidden rounded-xl m-2">
                    <img
                      src={trip.image || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'}
                      alt={trip.tripTitle}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                      onError={e => e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'}
                    />
                    <div className="absolute top-3 left-3">
                      <span className="bg-white/90 backdrop-blur-md text-[#0A66C2] text-[7px] font-black uppercase tracking-widest px-2 py-1 rounded-lg">
                        {trip.tripType || 'Premium'}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm text-[9px] font-black">
                      <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" /> {trip.rating || '4.8'}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-1.5 text-[8px] text-[#0A66C2] font-black uppercase tracking-widest mb-1">
                      <MapPin className="w-2.5 h-2.5" /> {trip.destination}
                    </div>
                    <h3 className="text-base font-black text-gray-900 mb-3 group-hover:text-[#0A66C2] transition-colors line-clamp-1 leading-tight">
                      {trip.tripTitle}
                    </h3>
                    <div className="flex items-center gap-4 text-[10px] text-gray-400 font-semibold mb-2">
                      {trip.startDate && trip.endDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000) || 7} Days
                        </span>
                      )}
                      {trip.maxCapacity && (
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" /> Max {trip.maxCapacity}</span>
                      )}
                    </div>

                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <div>
                        <p className="text-[7px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Starting from</p>
                        <p className="text-lg font-black text-gray-900 tracking-tight">
                          ₹{(trip.price || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <button onClick={() => navigate(`/trip/${trip.tripId}`)}
                        className="bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-[#0A66C2] transition-all shadow-md active:scale-95">
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 5. NEWSLETTER ── */}
      <section className="py-20 bg-[#0A66C2] px-6 md:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-black text-white mb-4 tracking-tight">Start Your Journey Today</h2>
          <p className="text-blue-200 mb-10 font-medium">
            Join Voyager &amp; unlock exclusive access to hand-selected stays and secret local routes.
          </p>
          {subscribed ? (
            <div className="bg-white/20 rounded-2xl px-8 py-4 inline-block text-white font-black">
              🎉 Welcome aboard! Check your inbox.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 bg-white/10 border border-white/20 text-white placeholder-blue-200 rounded-2xl px-6 py-4 focus:outline-none focus:bg-white/20 text-sm font-medium" />
              <button onClick={() => { if (email) setSubscribed(true); }}
                className="bg-white text-[#0A66C2] hover:bg-gray-50 px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all whitespace-nowrap shadow-lg">
                Get Started
              </button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
