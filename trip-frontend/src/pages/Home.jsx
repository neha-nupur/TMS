import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star, MapPin, Compass, Utensils, Activity,
  Globe, ChevronRight, IndianRupee, Clock,
  ShieldCheck, Headphones, Award, Share2
} from 'lucide-react';
import Hero from '../components/Hero';
import SeasonalDestinations from '../components/SeasonalDestinations';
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

  const [trips, setTrips] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingFood, setLoadingFood] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);

  useEffect(() => {
    fetchTrips().then(d => setTrips(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingTrips(false));
    fetchFood().then(d => setFood(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingFood(false));
    fetchActivities().then(d => setActivities(d.slice(0, 6))).catch(() => {}).finally(() => setLoadingActivities(false));
  }, []);

  /* ── Category Data ── */
  const CATEGORIES = [
    { icon: <Compass className="w-7 h-7" />, label: 'Trips', desc: 'Curated journeys across India & beyond', color: 'bg-blue-50 text-[#0A66C2]', path: '/trips' },
    { icon: <MapPin className="w-7 h-7" />, label: 'Hotels', desc: 'Premium stays for every traveller', color: 'bg-purple-50 text-purple-600', path: '/hotels' },
    { icon: <Utensils className="w-7 h-7" />, label: 'Food', desc: 'Curated dining experiences on the go', color: 'bg-orange-50 text-orange-500', path: '/food' },
    { icon: <Activity className="w-7 h-7" />, label: 'Activities', desc: 'Adventures & experiences worth remembering', color: 'bg-emerald-50 text-emerald-600', path: '/activities' },
  ];

  /* ── Why Voyager Data ── */
  const WHY = [
    { icon: <ShieldCheck className="w-6 h-6 text-[#0A66C2]" />, title: 'Verified & Trusted', desc: 'Every trip, hotel, and vendor is verified for quality and safety.' },
    { icon: <Headphones className="w-6 h-6 text-[#0A66C2]" />, title: '24/7 Support', desc: 'Expert travel advisors available round the clock.' },
    { icon: <Award className="w-6 h-6 text-[#0A66C2]" />, title: 'Best Price Guarantee', desc: 'Competitive pricing with no hidden charges, ever.' },
  ];

  /* ── Skeleton Loader ── */
  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse">
      <div className="h-36 bg-gray-100 rounded-xl mb-4" />
      <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-inter">

      {/* ── 1. HERO ── */}
      <Hero />

      {/* ── 2. EXPLORE CATEGORIES (platform-level) ── */}
      <section className="py-16 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <SectionHeader
          eyebrow="Everything in One Place"
          title="Explore Voyager"
          subtitle="Your all-in-one travel platform — from trips and hotels to food and activities."
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => navigate(cat.path)}
              className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-transparent hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-left flex flex-col gap-4"
            >
              <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <div>
                <h3 className="text-base font-black text-gray-900 mb-1">{cat.label}</h3>
                <p className="text-xs text-gray-500 font-medium leading-relaxed">{cat.desc}</p>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-[#0A66C2] transition-colors">
                Browse <ChevronRight className="w-3 h-3" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── 3. SEASONAL DESTINATIONS ── */}
      <SeasonalDestinations />

      {/* ── 4. FEATURED TRIPS ── */}
      <section className="py-16 px-6 md:px-12 max-w-7xl mx-auto w-full">
        <SectionHeader
          eyebrow="Handpicked for You"
          title="Featured Trips"
          subtitle="Popular curated journeys loved by thousands of travellers."
          cta="View All Trips"
          onCta={() => navigate('/trips')}
        />
        {loadingTrips ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
            <Compass className="w-12 h-12 text-gray-200 mb-3" />
            <p className="text-gray-400 font-medium">No trips found. Make sure the backend is running.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div
                key={trip.tripId}
                onClick={() => navigate(`/trip/${trip.tripId}`)}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer"
              >
                <div className="relative h-44 overflow-hidden bg-blue-50">
                  <img
                    src={trip.image || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800'}
                    alt={trip.tripTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent" />
                  <div className="absolute top-3 left-3">
                    <span className="bg-[#0A66C2] text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg">{trip.tripType || 'Featured'}</span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm text-gray-800 text-[10px] font-black px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" /> {trip.rating || '4.8'}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-black text-gray-900 mb-1 group-hover:text-[#0A66C2] transition-colors">{trip.tripTitle}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold mb-4">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" /> {trip.destination}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">Starting from</p>
                      <p className="text-lg font-black text-gray-900 flex items-center gap-0.5">
                        <IndianRupee className="w-4 h-4" />{(trip.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button className="bg-[#0A66C2] text-white text-[10px] font-black uppercase tracking-widest px-4 py-2.5 rounded-xl hover:bg-[#004182] transition-colors flex items-center gap-1">
                      Explore <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── 5. FOOD DISCOVERY ── */}
      <section className="py-16 px-6 md:px-12 bg-orange-50/40">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="Culinary Journeys"
            title="Taste the Journey"
            subtitle="Discover hand-picked dining experiences on your trips — from street bites to fine cuisine."
            cta="Explore Food"
            onCta={() => navigate('/food')}
          />
          {loadingFood ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : food.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-orange-200">
              <Utensils className="w-12 h-12 text-orange-200 mb-3" />
              <p className="text-gray-400 font-medium">No food items found. Make sure the backend is running.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {food.map((item) => (
                <div key={item.foodId} className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-orange-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                      <Utensils className="w-6 h-6" />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg border border-orange-100">{item.foodType}</span>
                  </div>
                  <h3 className="text-base font-black text-gray-900 mb-1">{item.restaurantName}</h3>
                  <p className="text-xs text-gray-500 font-semibold mb-5">{item.cuisineType} Cuisine</p>
                  <div className="flex items-center justify-between border-t border-gray-50 pt-4">
                    <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      {item.trip?.destination || 'On-trip dining'}
                    </div>
                    <p className="text-base font-black text-gray-900 flex items-center gap-0.5">
                      <IndianRupee className="w-3.5 h-3.5" />{(item.cost || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 6. ACTIVITIES DISCOVERY ── */}
      <section className="py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="Local Experiences"
            title="Experiences You'll Love"
            subtitle="From himalayan treks to beach adventures — activities curated for every kind of explorer."
            cta="Explore Activities"
            onCta={() => navigate('/activities')}
          />
          {loadingActivities ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-indigo-200">
              <Activity className="w-12 h-12 text-indigo-200 mb-3" />
              <p className="text-gray-400 font-medium">No activities found. Make sure the backend is running.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activities.map((act) => (
                <div key={act.activityId} className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                      <Activity className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 text-[9px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1.5 rounded-lg border border-indigo-100">
                      <Clock className="w-3 h-3" /> {act.durationHours} hrs
                    </div>
                  </div>
                  <h3 className="text-base font-black text-gray-900 mb-1">{act.activityName}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold mb-5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />{act.location}
                  </div>
                  <div className="flex items-center justify-between border-t border-gray-50 pt-4">
                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">{act.activityDate}</span>
                    <p className="text-base font-black text-gray-900 flex items-center gap-0.5">
                      <IndianRupee className="w-3.5 h-3.5" />{(act.costs || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 7. WHY VOYAGER (simplified 3-card) ── */}
      <section className="py-16 px-6 md:px-12 bg-[#0A66C2]">
        <div className="max-w-7xl mx-auto text-center text-white mb-12">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-200 mb-3">The Voyager Standard</p>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight">Why Travellers Choose Us</h2>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {WHY.map((item, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-7 border border-white/20 text-white flex flex-col items-center text-center hover:bg-white/20 transition-all">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-5 shadow-lg">{item.icon}</div>
              <h3 className="text-base font-black mb-2">{item.title}</h3>
              <p className="text-blue-100/70 text-sm font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 8. TESTIMONIALS (2 reviews) ── */}
      <section className="py-16 px-6 md:px-12 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <SectionHeader eyebrow="Guest Perspectives" title="What Our Guests Say" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
            {[
              {
                text: '"The Manali Snow Adventure was flawlessly planned. Voyager handled everything — hotels, food, activities. Truly a 10/10 experience!"',
                name: 'Sarah Jenkins', role: 'Voyager Member', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150'
              },
              {
                text: '"Booked a Goa trip for 8 people through Voyager — the dashboard made tracking everyone\'s bookings incredibly easy. Loved the seamless payment flow."',
                name: 'David Chen', role: 'Group Traveller', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150'
              }
            ].map((r, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-4 right-6 text-gray-100 font-serif text-7xl leading-none select-none">"</div>
                <div className="flex mb-4 gap-1">{[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 font-medium">{r.text}</p>
                <div className="flex items-center gap-3 border-t border-gray-50 pt-5">
                  <img src={r.img} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                  <div><p className="text-sm font-black text-gray-900">{r.name}</p><p className="text-[10px] text-gray-400 font-medium">{r.role}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 9. CTA SECTION ── */}
      <section className="py-12 px-6 bg-white">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-[#0A66C2] to-blue-700 rounded-[2rem] p-12 md:p-16 text-center text-white">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-200 mb-4">Your Journey Awaits</p>
          <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">Ready for Your Next Great Escape?</h2>
          <p className="text-blue-100/80 text-base mb-10 font-medium max-w-xl mx-auto">Book your curated journey today — complete with hotels, food, and activities in one seamless flow.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => navigate('/trips')} className="bg-white text-[#0A66C2] hover:bg-gray-50 px-10 py-4 rounded-xl font-black text-[11px] tracking-widest uppercase shadow-lg transition-all w-full sm:w-auto hover:scale-105">
              Start Planning
            </button>
            <button onClick={() => navigate('/destinations')} className="border border-white/40 hover:bg-white/10 text-white px-10 py-4 rounded-xl font-black text-[11px] tracking-widest uppercase transition-all w-full sm:w-auto">
              View Destinations
            </button>
          </div>
        </div>
      </section>

      {/* ── 10. FOOTER ── */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

            {/* Left: Brand */}
            <div>
              <h3 className="text-2xl font-black italic text-[#0A66C2] tracking-tighter mb-2">Voyager</h3>
              <p className="text-gray-400 text-sm font-medium mb-6 leading-relaxed">Your all-in-one travel companion — curated trips, hotels, food, and activities in one seamless platform.</p>
              <div className="flex gap-3">
                {['IG', 'in', 'tw'].map(s => (
                  <button key={s} aria-label={s} className="w-9 h-9 bg-gray-800 hover:bg-[#0A66C2] rounded-xl flex items-center justify-center transition-colors text-xs font-black text-gray-400 hover:text-white">
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Center: Explore Links */}
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-5">Explore</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'Trips', path: '/trips' },
                  { label: 'Destinations', path: '/destinations' },
                  { label: 'Hotels', path: '/hotels' },
                  { label: 'Food', path: '/food' },
                  { label: 'Activities', path: '/activities' },
                ].map(link => (
                  <li key={link.label}>
                    <button onClick={() => navigate(link.path)} className="text-sm text-gray-400 hover:text-white font-medium transition-colors">{link.label}</button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Company Links */}
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-5">Company</h4>
              <ul className="space-y-3">
                {[
                  { label: 'About Us', path: '/about' },
                  { label: 'Contact', path: '/contact' },
                  { label: 'Privacy Policy', path: '/privacy' },
                  { label: 'Terms & Conditions', path: '/terms' },
                  { label: 'Dashboard', path: '/dashboard' },
                ].map(link => (
                  <li key={link.label}>
                    <button onClick={() => navigate(link.path)} className="text-sm text-gray-400 hover:text-white font-medium transition-colors">{link.label}</button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-600 font-medium">© 2026 Voyager Travel Platform. All rights reserved.</p>
            <div className="flex items-center gap-2 text-xs text-gray-600 font-medium">
              <Globe className="w-3.5 h-3.5" /> India's favourite curated travel platform
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;
