import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin, Calendar, Users, Search, Compass, Building2, Utensils,
  Sparkles, Car, ShieldCheck, ArrowRight, Heart, Sun,
  GraduationCap, Briefcase, HeartHandshake, UserCheck, Clock, Star
} from 'lucide-react';
import { catalogueApi, wishlistApi, reviewApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, getDestinationImage, getRecentlyViewed, handleImgError } from '../../utils/formatters';
import { getAssetImage } from '../../services/assetHydration';
import { Button, Badge, SkeletonCard } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const CATEGORY_CARDS = [
  { id: 'FAMILY', title: 'Family Trips', desc: 'Multi-generational comfort, spacious stays, and relaxed pacing.', icon: Users, tone: 'bg-teal-50 text-teal-700' },
  { id: 'SCHOOL', title: 'School Trips', desc: 'Safe educational tours with teacher & coordinator planning.', icon: GraduationCap, tone: 'bg-amber-50 text-amber-700' },
  { id: 'COLLEGE', title: 'College Trips', desc: 'Group adventures, industrial visits, and student-friendly budgets.', icon: Compass, tone: 'bg-indigo-50 text-indigo-700' },
  { id: 'CORPORATE', title: 'Corporate Trips', desc: 'Team-building retreats, offsites, and conference logistics.', icon: Briefcase, tone: 'bg-slate-100 text-slate-800' },
  { id: 'FRIENDS', title: 'Friends Trips', desc: 'Beaches, road trips, and shared experiences built together.', icon: Sparkles, tone: 'bg-orange-50 text-orange-600' },
  { id: 'HONEYMOON', title: 'Honeymoon', desc: 'Curated romantic escapes with private stays and dining.', icon: Heart, tone: 'bg-rose-50 text-rose-600' },
  { id: 'ADVENTURE', title: 'Adventure Trips', desc: 'Trekking, rafting, camping, and outdoor expeditions.', icon: MapPin, tone: 'bg-emerald-50 text-emerald-700' },
  { id: 'PARENT', title: 'Senior Citizen Trips', desc: 'Accessible stays, comfortable transport, and gentle schedules.', icon: HeartHandshake, tone: 'bg-sky-50 text-sky-700' },
];

const WHY_VOYAGER = [
  { title: '100% User-Controlled', desc: 'Never auto-added hotels, meals, or activities. You pick every service.', icon: UserCheck },
  { title: 'Flexible Accommodation', desc: 'Compare hotels by star rating and room type, or arrange your own stay.', icon: Building2 },
  { title: 'Personalized Dining', desc: 'Choose restaurants and meal plans, or skip dining completely.', icon: Utensils },
  { title: 'Curated Experiences', desc: 'Add multiple activities with dates, slots, and participant counts.', icon: Sparkles },
  { title: 'Transport Freedom', desc: 'Pick outbound and return travel options or bring your own transport.', icon: Car },
  { title: 'Authoritative Pricing', desc: 'Backend-verified cost breakdown with zero hidden fees or duplicates.', icon: ShieldCheck },
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [activities, setActivities] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [recentDests] = useState(() => getRecentlyViewed());
  const [loading, setLoading] = useState(true);

  const [destQuery, setDestQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);
  const [seasonTab, setSeasonTab] = useState('Winter');

  const [search, setSearch] = useState({
    destinationId: '',
    category: 'FAMILY',
    departureCity: '',
    startDate: '',
    endDate: '',
    travelers: 2,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [destData, hotelData, actData, revData] = await Promise.all([
          catalogueApi.getDestinations(),
          catalogueApi.getHotels(),
          catalogueApi.getActivities(),
          reviewApi.getReviews().catch(() => []),
        ]);
        setDestinations(Array.isArray(destData) ? destData : []);
        setHotels(Array.isArray(hotelData) ? hotelData.slice(0, 4) : []);
        setActivities(Array.isArray(actData) ? actData.slice(0, 4) : []);
        const genuine = Array.isArray(revData) ? revData.filter((r) => !r.isDemo) : [];
        setReviews(genuine.slice(0, 3));
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const suggestions = destinations.filter((d) =>
    !destQuery.trim() ||
    d.destinationName?.toLowerCase().includes(destQuery.toLowerCase()) ||
    d.state?.toLowerCase().includes(destQuery.toLowerCase())
  ).slice(0, 7);

  const handlePlanSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.destinationId) params.set('destinationId', search.destinationId);
    if (search.category) params.set('category', search.category);
    if (search.departureCity) params.set('departureCity', search.departureCity);
    if (search.startDate) params.set('startDate', search.startDate);
    if (search.endDate) params.set('endDate', search.endDate);
    if (search.travelers) params.set('adults', search.travelers);
    navigate(`/plan-trip?${params.toString()}`);
  };

  const handleWishlist = async (itemType, itemId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save items to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    try {
      await wishlistApi.add(itemType, itemId);
      showToast('Saved to your wishlist!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const seasonalMatches = destinations.filter((d) => {
    const s = (d.bestSeason || '').toLowerCase();
    if (seasonTab === 'Winter') return s.includes('nov') || s.includes('dec') || s.includes('oct') || s.includes('winter');
    if (seasonTab === 'Summer') return s.includes('apr') || s.includes('may') || s.includes('jun') || s.includes('mar');
    return s.includes('sep') || s.includes('oct') || s.includes('all');
  }).slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 bg-slate-950 overflow-visible">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=2000&auto=format&fit=crop')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <Badge tone="teal" className="mb-4 bg-teal-500/20 text-teal-200 border-teal-400/30">
              {destinations.length > 0 ? `${destinations.length} Curated Destinations Ready` : 'User-Controlled Trip Planning'}
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08] mb-5">
              Every Journey Begins with a <span className="text-teal-400">Better Plan.</span>
            </h1>
            <p className="text-lg text-slate-200 leading-relaxed max-w-2xl mb-6">
              Discover destinations, customize your itinerary and organize your next adventure with Voyager.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="coral" onClick={() => navigate('/plan-trip')}>Plan Your Trip <ArrowRight className="w-4 h-4" /></Button>
              <Button variant="outline" className="bg-white/10 text-white border-white/25 hover:bg-white/20" onClick={() => navigate('/destinations')}>
                Explore Destinations
              </Button>
            </div>
          </div>

          {/* Search & Planning Bar with Autocomplete */}
          <form onSubmit={handlePlanSubmit} className="bg-white rounded-2xl shadow-2xl p-4 sm:p-5 border border-slate-100 relative z-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Destination</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={destQuery}
                    onFocus={() => setShowSuggest(true)}
                    onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
                    onChange={(e) => {
                      setDestQuery(e.target.value);
                      setSearch((s) => ({ ...s, destinationId: '' }));
                      setShowSuggest(true);
                    }}
                    placeholder="Search Goa, Manali..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                  />
                </div>
                {showSuggest && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-200 max-h-60 overflow-y-auto z-50">
                    {suggestions.map((d) => (
                      <button
                        type="button"
                        key={d.destinationId}
                        onMouseDown={() => {
                          setDestQuery(d.destinationName);
                          setSearch((s) => ({ ...s, destinationId: String(d.destinationId) }));
                          setShowSuggest(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-teal-50 flex items-center justify-between"
                      >
                        <span className="font-semibold text-slate-800">{d.destinationName}</span>
                        <span className="text-xs text-slate-400">{d.state}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Trip Category</label>
                <select
                  value={search.category}
                  onChange={(e) => setSearch((s) => ({ ...s, category: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                >
                  <option value="FAMILY">Family Vacation</option>
                  <option value="COLLEGE">College Trip</option>
                  <option value="SCHOOL">School Trip</option>
                  <option value="CORPORATE">Corporate Outing</option>
                  <option value="FRIENDS">Friends Trip</option>
                  <option value="HONEYMOON">Honeymoon</option>
                  <option value="SOLO">Solo Trip</option>
                  <option value="ADVENTURE">Adventure Trip</option>
                  <option value="PARENT">Parent / Senior</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">From City</label>
                <input
                  type="text"
                  value={search.departureCity}
                  onChange={(e) => setSearch((s) => ({ ...s, departureCity: e.target.value }))}
                  placeholder="e.g. Mumbai, Delhi"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Departure</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={search.startDate}
                    onChange={(e) => setSearch((s) => ({ ...s, startDate: e.target.value }))}
                    className="w-full pl-9 pr-2 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Travelers</label>
                <div className="relative">
                  <Users className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={search.travelers}
                    onChange={(e) => setSearch((s) => ({ ...s, travelers: parseInt(e.target.value || '1', 10) }))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button type="submit" variant="coral" className="w-full py-2.5 h-[42px]">
                  <Search className="w-4 h-4" /> Plan My Trip
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* RECENTLY VIEWED (IF ANY) */}
      {recentDests.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 w-full">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Recently Viewed</p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {recentDests.map((rd) => (
              <Link key={rd.destinationId} to={`/destinations/${rd.destinationId}`}
                className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-2.5 pr-4 shrink-0 hover:border-teal-400 transition-colors">
                <img src={getDestinationImage(rd.destinationName, rd.imageUrl, rd.destinationId)} alt={rd.destinationName}
                  onError={handleImgError} className="w-12 h-12 rounded-lg object-cover" />
                <div>
                  <p className="text-sm font-bold text-slate-900">{rd.destinationName}</p>
                  <p className="text-xs text-slate-500">{rd.state}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. TRIP CATEGORIES */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1.5">Tailored Planning</p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Every Journey Has a Story. Let&apos;s Plan Yours.</h2>
          </div>
          <Link to="/group-trips" className="text-sm font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1.5">
            Organizing a Group? Explore Group Trips <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <button key={cat.id} onClick={() => navigate(`/plan-trip?category=${cat.id}`)}
                className="group bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-teal-300 hover:shadow-lg transition-all text-left flex flex-col">
                <div className={`w-11 h-11 rounded-xl ${cat.tone} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">{cat.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed flex-1">{cat.desc}</p>
                <span className="mt-4 text-xs font-bold text-teal-600 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Start Planning <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. POPULAR DESTINATIONS */}
      <section className="py-14 bg-white border-y border-slate-200/70 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1.5">Destination Discovery</p>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Popular Destinations</h2>
            </div>
            <Button variant="outline" onClick={() => navigate('/destinations')}>
              Browse All {destinations.length} Destinations <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {destinations.slice(0, 8).map((dest, idx) => (
                <div key={dest.destinationId} className="group bg-slate-50 rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-xl transition-all flex flex-col">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={getDestinationImage(dest.destinationName, dest.imageUrl, idx)}
                      alt={dest.destinationName}
                      loading="lazy"
                      onError={handleImgError}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button onClick={() => handleWishlist('DESTINATION', dest.destinationId)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-600 hover:text-orange-500 flex items-center justify-center shadow" title="Save to Wishlist">
                      <Heart className="w-4 h-4" />
                    </button>
                    {dest.bestSeason && (
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px] font-semibold">
                        Best: {dest.bestSeason}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs font-semibold text-teal-600 mb-1">{[dest.state, dest.country].filter(Boolean).join(', ') || 'India'}</p>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{dest.destinationName}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">{dest.shortIntro || dest.description}</p>
                    <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      {dest.startingPrice ? (
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">From</span>
                          <span className="text-base font-extrabold text-slate-900">{formatCurrency(dest.startingPrice)}</span>
                        </div>
                      ) : <span className="text-xs font-semibold text-slate-500">Custom Build</span>}
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => navigate(`/destinations/${dest.destinationId}`)}>Explore</Button>
                        <Button size="sm" onClick={() => navigate(`/plan-trip?destinationId=${dest.destinationId}`)}>Plan</Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SEASONAL TRAVEL SUGGESTIONS */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-1">Seasonal Inspiration</p>
            <h2 className="text-2xl font-extrabold text-slate-900">Where to Travel by Season</h2>
          </div>
          <div className="flex gap-2">
            {['Winter', 'Summer', 'Year-Round'].map((s) => (
              <button key={s} onClick={() => setSeasonTab(s)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${seasonTab === s ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
                <Sun className="w-3.5 h-3.5 inline mr-1" /> {s}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {seasonalMatches.map((d, i) => (
            <Link key={d.destinationId} to={`/destinations/${d.destinationId}`} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-all">
              <img src={getDestinationImage(d.destinationName, d.imageUrl, i)} alt={d.destinationName} loading="lazy" onError={handleImgError} className="h-36 w-full object-cover" />
              <div className="p-4">
                <p className="text-xs font-semibold text-teal-600">{d.bestSeason}</p>
                <h3 className="font-bold text-slate-900">{d.destinationName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{d.idealDuration || '3-4 Days'} · {d.budgetRange || 'Flexible'}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED HOTELS & ACTIVITIES */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-12">
        <div>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Handpicked Stays</p>
              <h2 className="text-2xl font-extrabold text-slate-900">Recommended Hotels</h2>
            </div>
            <Link to="/hotels" className="text-sm font-bold text-teal-600 hover:underline">View all hotels →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {hotels.map((h) => (
              <div key={h.hotelId} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                <img src={h.imageUrl || getAssetImage('hotels', h.hotelId)} alt={h.hotelName} loading="lazy" onError={handleImgError} className="h-40 w-full object-cover" />
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs font-semibold text-teal-600">{h.city || 'India'}</p>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1">{h.hotelName}</h3>
                  <p className="text-xs text-slate-500 mb-3">{h.hotelType || `${h.starRating || 3}-Star Stay`}</p>
                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{formatCurrency(h.costPerNight)}<span className="text-xs font-normal text-slate-500">/night</span></span>
                    <Link to={`/hotel/${h.hotelId}`} className="text-xs font-bold text-teal-600 hover:underline">Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-1">Experiences</p>
              <h2 className="text-2xl font-extrabold text-slate-900">Trending Activities</h2>
            </div>
            <Link to="/activities" className="text-sm font-bold text-teal-600 hover:underline">View all activities →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activities.map((a) => (
              <div key={a.activityId} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
                <img src={a.imageUrl || getAssetImage('activities', a.activityId)} alt={a.activityName} loading="lazy" onError={handleImgError} className="h-40 w-full object-cover" />
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs font-semibold text-orange-600">{a.location || 'India'}</p>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1">{a.activityName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mb-3"><Clock className="w-3.5 h-3.5" /> {a.durationHours || 2} hrs</p>
                  <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{formatCurrency(a.costs)}<span className="text-xs font-normal text-slate-500">/person</span></span>
                    <Link to={`/activity/${a.activityId}`} className="text-xs font-bold text-teal-600 hover:underline">Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GENUINE TRAVELER REVIEWS */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Traveler Feedback</p>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Traveler Reviews</h2>
        {reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Be among the first travelers to share your Voyager experience.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <div className="flex gap-0.5 text-amber-500">
                  {[...Array(r.rating || 5)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-amber-500" />)}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                <p className="text-xs font-bold text-slate-900">{r.reviewerName}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. WHY CHOOSE VOYAGER & HOW IT WORKS */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400 mb-2">Why Voyager</p>
            <h2 className="text-3xl font-extrabold tracking-tight mb-3">Transparent Trip Building, Zero Surprises</h2>
            <p className="text-sm text-slate-400">Every hotel, meal, activity, and transport option is explicitly chosen by you.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
            {WHY_VOYAGER.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-6">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold mb-1.5">{item.title}</h3>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-800 rounded-3xl p-8 border border-slate-700">
            <h3 className="text-xl font-extrabold text-center mb-8">How Voyager Works</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { step: '01', title: 'Discover your destination', desc: 'Explore curated cities, seasons, and local highlights.' },
                { step: '02', title: 'Customize your journey', desc: 'Set dates, travelers, and your preferred stays.' },
                { step: '03', title: 'Choose your experiences', desc: 'Add or skip dining, activities, and transport.' },
                { step: '04', title: 'Review your itinerary', desc: 'Inspect your full plan and transparent cost summary.' },
                { step: '05', title: 'Manage your trip', desc: 'Book securely, download PDF tickets, and track updates.' },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-3">
                  <span className="text-2xl font-black text-teal-400">{s.step}</span>
                  <div>
                    <h4 className="font-bold text-white mb-1 text-sm">{s.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button variant="coral" size="lg" onClick={() => navigate('/plan-trip')}>
                Start Building Your Trip <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
