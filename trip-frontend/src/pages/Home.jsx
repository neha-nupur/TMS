import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star, MapPin, Compass, Utensils, Activity,
  Globe, ChevronRight, IndianRupee, Clock,
  ShieldCheck, Headphones, Award, Building, ArrowRight
} from 'lucide-react';
import Hero from '../components/Hero';
import ExploreCategories from '../components/ExploreCategories';
import Footer from '../components/Footer';
import { fetchTrips, fetchFood, fetchActivities } from '../services/api';

/* ── HELPER: Section Header ── */
const SectionHeader = ({ eyebrow, title, subtitle, cta, onCta }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0A66C2] mb-2">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">{title}</h2>
      {subtitle && <p className="text-gray-500 mt-2 text-sm font-medium max-w-xl">{subtitle}</p>}
    </div>
    {cta && (
      <button
        onClick={onCta}
        className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-[#0A66C2] border border-blue-200 bg-blue-50 hover:bg-[#0A66C2] hover:text-white px-5 py-2.5 rounded-xl transition-all whitespace-nowrap self-start md:self-auto"
      >
        {cta} <ChevronRight className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);

const Home = () => {
  const navigate = useNavigate();

  // State Management & API Fetching (Preserved as requested)
  const [trips, setTrips] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingFood, setLoadingFood] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);

  const [visibleSections, setVisibleSections] = useState({});

  useEffect(() => {
    fetchTrips().then(d => setTrips(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingTrips(false));
    fetchFood().then(d => setFood(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingFood(false));
    fetchActivities().then(d => setActivities(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingActivities(false));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setVisibleSections(prev => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );

    ['explore-section', 'trips-section'].forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  /* ── What You Can Explore Data ── */
  const EXPLORE_CARDS = [
    { title: 'Trips', desc: 'Discover curated trips based on your interests', icon: <Compass className="w-7 h-7" />, color: 'bg-blue-50 text-[#0A66C2]', path: '/trips' },
    { title: 'Hotels', desc: 'Find comfortable stays for your journey', icon: <Building className="w-7 h-7" />, color: 'bg-indigo-50 text-indigo-600', path: '/hotels' },
    { title: 'Food', desc: 'Experience local cuisines and dining', icon: <Utensils className="w-7 h-7" />, color: 'bg-orange-50 text-orange-500', path: '/food' },
    { title: 'Activities', desc: 'Add exciting experiences to your trip', icon: <Activity className="w-7 h-7" />, color: 'bg-emerald-50 text-emerald-600', path: '/activities' }
  ];

  /* ── Skeleton Loader ── */
  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse h-72 shadow-sm">
      <div className="h-40 bg-gray-100 rounded-xl mb-4" />
      <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-outfit">

      {/* ── 1. HERO (Preserved Exactly) ── */}
      <Hero />

      {/* ── 2. WHAT YOU CAN EXPLORE (Improved Glassmorphism UI) ── */}
      <section 
        id="explore-section"
        className={`py-24 px-6 md:px-12 max-w-7xl mx-auto w-full relative transition-all duration-1000 ${visibleSections['explore-section'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      >
        {/* Background Decorative Element */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-50/50 via-transparent to-transparent -z-10 pointer-events-none"></div>

        <SectionHeader
          eyebrow="Platform Features"
          title="What You Can Explore"
          subtitle="Navigate seamlessly through our platform's core offerings to build your perfect journey."
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {EXPLORE_CARDS.map((cat, idx) => (
            <button
              key={cat.title}
              onClick={() => navigate(cat.path)}
              className="group relative bg-white/40 backdrop-blur-md rounded-[2.5rem] p-10 border border-white/60 hover:border-blue-200 hover:bg-white/80 hover:shadow-[0_22px_70px_4px_rgba(10,102,194,0.1)] hover:-translate-y-2 transition-all duration-500 text-left flex flex-col items-start gap-6 h-full shadow-sm"
            >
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
              
              {/* Subtle accent index */}
              <span className="absolute top-8 right-10 text-4xl font-black text-gray-900/5 group-hover:text-blue-500/10 transition-colors pointer-events-none">
                0{idx + 1}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── 3. EXPLORE CATEGORIES ── */}
      <ExploreCategories />

      {/* ── 5. FEATURED TRIPS (Improved Spacing, Hover, Details Button, Rs.0 Fix) ── */}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
            ) : trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <Compass className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium text-sm">No trips found. Make sure your local endpoints are active.</p>
            </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8">
                {trips.map((trip) => {
                    return (
                    <div
                        key={trip.tripId}
                        className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-500 flex flex-col h-full"
                    >
                        {/* Image Section */}
                        <div className="relative h-48 overflow-hidden rounded-xl m-2">
                            <img
                                src={trip.image || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'}
                                alt={trip.tripTitle}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                loading="lazy"
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'; }}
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
                        
                        {/* Content Section */}
                        <div className="p-5 flex-1 flex flex-col">
                            <div className="flex items-center gap-1.5 text-[8px] text-[#0A66C2] font-black uppercase tracking-widest mb-1">
                                <MapPin className="w-2.5 h-2.5" /> {trip.destination}
                            </div>
                            <h3 className="text-base font-black text-gray-900 mb-3 group-hover:text-[#0A66C2] transition-colors line-clamp-1 leading-tight">
                                {trip.tripTitle}
                            </h3>
                            
                            <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <p className="text-[7px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Starting from</p>
                                    <p className="text-lg font-black text-gray-900 tracking-tight">
                                        ₹{trip.price.toLocaleString('en-IN')}
                                    </p>
                                </div>
                                <button 
                                    onClick={() => navigate(`/trip/${trip.tripId}`)}
                                    className="bg-gray-900 text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-[#0A66C2] transition-all shadow-md active:scale-95"
                                >
                                    Details
                                </button>
                            </div>
                        </div>
                    </div>
                    )
                })}
            </div>
            )}
        </div>
      </section>

      <Footer />

    </div>
  );
};

export default Home;
