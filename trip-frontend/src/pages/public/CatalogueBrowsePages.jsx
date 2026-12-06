import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Star, Clock, ArrowRight, Loader2, Search,
  SlidersHorizontal, Scale, X, Check, Utensils
} from 'lucide-react';
import { catalogueApi, extractErrorMessage } from '../../services/api';
import { formatCurrency, handleImgError } from '../../utils/formatters';
import { getAssetImage, getFoodImage } from '../../services/assetHydration';
import { Button, Badge, ErrorState } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

export const HotelsListPage = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');
  const [minStars, setMinStars] = useState(0);
  const [sortBy, setSortBy] = useState('featured');
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    catalogueApi.getHotels()
      .then((d) => setHotels(Array.isArray(d) ? d : []))
      .catch((e) => setError(extractErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const cities = useMemo(() => {
    const set = new Set(hotels.map((h) => h.city).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [hotels]);

  const filteredHotels = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = hotels.filter((h) => {
      if (cityFilter !== 'ALL' && h.city !== cityFilter) return false;
      if (minStars > 0 && Number(h.starRating || 0) < minStars) return false;
      if (q) {
        const hay = `${h.hotelName || ''} ${h.city || ''} ${h.address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.costPerNight || 0) - Number(b.costPerNight || 0));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.costPerNight || 0) - Number(a.costPerNight || 0));
    if (sortBy === 'rating_desc') return [...list].sort((a, b) => Number(b.starRating || 0) - Number(a.starRating || 0));
    return list;
  }, [hotels, search, cityFilter, minStars, sortBy]);

  const compareHotels = useMemo(
    () => hotels.filter((h) => compareIds.includes(h.hotelId)),
    [hotels, compareIds]
  );

  const toggleCompare = (hotelId) => {
    setCompareIds((prev) => {
      if (prev.includes(hotelId)) return prev.filter((id) => id !== hotelId);
      if (prev.length >= 3) return [...prev.slice(1), hotelId];
      return [...prev, hotelId];
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-20">
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Accommodation Catalogue</p>
            <h1 className="text-3xl font-extrabold text-slate-900">Explore Hotels</h1>
            <p className="text-sm text-slate-500 mt-1">Showing {filteredHotels.length} of {hotels.length} verified stays</p>
          </div>
          <div className="flex items-center gap-3">
            {compareIds.length > 0 && (
              <Button variant="outline" onClick={() => setShowCompare(true)}>
                <Scale className="w-4 h-4" /> Compare ({compareIds.length}/3)
              </Button>
            )}
            <Button onClick={() => navigate('/plan-trip')}>Plan a Trip <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </div>

        {/* Filter & Sort Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hotel, city, or area..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {cities.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Cities' : c}</option>)}
          </select>
          <select
            value={minStars}
            onChange={(e) => setMinStars(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value={0}>All Star Ratings</option>
            <option value={5}>5 Star Luxury</option>
            <option value={4}>4 Star &amp; Above</option>
            <option value={3}>3 Star &amp; Above</option>
          </select>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Rating: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div> :
         error ? <ErrorState message={error} /> :
         filteredHotels.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-semibold mb-3">No hotels match your current filters.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setCityFilter('ALL'); setMinStars(0); setSortBy('featured'); }}>
              Reset Filters
            </Button>
          </div>
         ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((h) => {
              const isCompared = compareIds.includes(h.hotelId);
              return (
                <div key={h.hotelId} className={`bg-white rounded-2xl border overflow-hidden flex flex-col shadow-sm transition ${isCompared ? 'border-teal-500 ring-2 ring-teal-500/20' : 'border-slate-200'}`}>
                  <div className="relative">
                    <img
                      src={h.imageUrl || getAssetImage('hotels', h.hotelId)}
                      alt={h.hotelName}
                      onError={handleImgError}
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleCompare(h.hotelId)}
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm transition ${
                        isCompared ? 'bg-teal-600 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'
                      }`}
                    >
                      {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
                      {isCompared ? 'Selected' : 'Compare'}
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-center mb-1">
                      <Badge tone="teal">{h.city || 'India'}</Badge>
                      {h.starRating && <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-500" /> {h.starRating}</span>}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">{h.hotelName}</h3>
                    <p className="text-xs text-slate-500 mb-4 flex-1">{h.address}</p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{formatCurrency(h.costPerNight)}<span className="text-xs font-normal text-slate-500">/night</span></span>
                      <Link to={`/hotel/${h.hotelId}`} className="text-xs font-bold text-teal-600 hover:underline">View Details</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Compare Hotels Modal */}
      {showCompare && compareHotels.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Compare Hotels ({compareHotels.length})</h2>
                <p className="text-xs text-slate-500">Side-by-side comparison of rate, rating, and location</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setCompareIds([]); setShowCompare(false); }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompare(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {compareHotels.map((h) => (
                <div key={h.hotelId} className="rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                  <img
                    src={h.imageUrl || getAssetImage('hotels', h.hotelId)}
                    alt={h.hotelName}
                    onError={handleImgError}
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-4 space-y-3 flex-1 flex flex-col text-sm">
                    <h3 className="font-bold text-slate-900 text-base">{h.hotelName}</h3>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">City</span>
                      <span className="font-semibold text-slate-800">{h.city || '—'}</span>
                    </div>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Star Rating</span>
                      <span className="font-bold text-amber-600">{h.starRating ? `${h.starRating} ★` : 'Standard'}</span>
                    </div>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">Cost / Night</span>
                      <span className="font-extrabold text-teal-700">{formatCurrency(h.costPerNight)}</span>
                    </div>
                    <div className="text-xs text-slate-500 flex-1">
                      <span className="block font-semibold text-slate-700 mb-0.5">Address</span>
                      {h.address || 'Central location'}
                    </div>
                    <div className="pt-2 flex gap-2">
                      <Button className="flex-1 text-xs py-2" onClick={() => navigate('/plan-trip')}>Select</Button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(h.hotelId)}
                        className="px-3 py-2 text-xs font-bold text-rose-600 bg-rose-50 rounded-xl hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export const HotelDetailPage = () => {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    catalogueApi.getHotelById(hotelId).then(setHotel).finally(() => setLoading(false));
  }, [hotelId]);

  if (loading) return <div className="min-h-screen pt-28 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  if (!hotel) return <div className="min-h-screen pt-28 text-center">Hotel not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg">
        <img
          src={hotel.imageUrl || getAssetImage('hotels', hotel.hotelId)}
          alt={hotel.hotelName}
          onError={handleImgError}
          className="h-72 w-full object-cover"
        />
        <div className="p-8 space-y-4">
          <Link to="/hotels" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"><ArrowLeft className="w-4 h-4" /> Back to Hotels</Link>
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900">{hotel.hotelName}</h1>
            {hotel.starRating && (
              <Badge tone="amber">{hotel.starRating} ★ Rated</Badge>
            )}
          </div>
          <p className="text-sm text-slate-600 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-teal-600" /> {hotel.address}, {hotel.city}</p>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div><span className="text-xs text-slate-400 block">Rate</span><span className="text-2xl font-extrabold text-slate-900">{formatCurrency(hotel.costPerNight)} / night</span></div>
            <Button variant="coral" onClick={() => navigate('/plan-trip')}>Select in Trip Builder</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ActivitiesListPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    catalogueApi.getActivities().then((d) => setItems(Array.isArray(d) ? d : [])).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(items.map((a) => a.category).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((a) => {
      if (categoryFilter !== 'ALL' && a.category !== categoryFilter) return false;
      if (q) {
        const hay = `${a.activityName || ''} ${a.location || ''} ${a.description || ''} ${a.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.costs || 0) - Number(b.costs || 0));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.costs || 0) - Number(a.costs || 0));
    if (sortBy === 'duration_asc') return [...list].sort((a, b) => Number(a.durationHours || 2) - Number(b.durationHours || 2));
    return list;
  }, [items, search, categoryFilter, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-20">
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-1">Experiences Catalogue</p>
            <h1 className="text-3xl font-extrabold text-slate-900">Activities &amp; Sightseeing</h1>
            <p className="text-sm text-slate-500 mt-1">Showing {filtered.length} of {items.length} curated experiences</p>
          </div>
          <Button onClick={() => navigate('/plan-trip')}>Plan a Trip <ArrowRight className="w-4 h-4" /></Button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activities, landmarks, cities..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {categories.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>)}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="duration_asc">Duration: Shortest First</option>
          </select>
        </div>

        {loading ? <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div> :
         filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-semibold mb-3">No activities match your current filters.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setCategoryFilter('ALL'); setSortBy('featured'); }}>
              Reset Filters
            </Button>
          </div>
         ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((a) => (
              <div key={a.activityId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
                <img
                  src={a.imageUrl || getAssetImage('activities', a.activityId)}
                  alt={a.activityName}
                  onError={handleImgError}
                  className="h-44 w-full object-cover"
                />
                <div className="p-5 flex-1 flex flex-col">
                  {a.category && <Badge tone="coral" className="w-fit mb-2">{a.category}</Badge>}
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{a.activityName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-3"><Clock className="w-3.5 h-3.5" /> {a.durationHours || 2} hrs · {a.location}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 mb-4 flex-1">{a.description || a.notes}</p>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{formatCurrency(a.costs)}<span className="text-xs font-normal text-slate-500">/person</span></span>
                    <Link to={`/activity/${a.activityId}`} className="text-xs font-bold text-teal-600 hover:underline">Details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export const ActivityDetailPage = () => {
  const { activityId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    catalogueApi.getActivityById(activityId).then(setItem).finally(() => setLoading(false));
  }, [activityId]);

  if (loading) return <div className="min-h-screen pt-28 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  if (!item) return <div className="min-h-screen pt-28 text-center">Activity not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg">
        <img
          src={item.imageUrl || getAssetImage('activities', item.activityId)}
          alt={item.activityName}
          onError={handleImgError}
          className="h-72 w-full object-cover"
        />
        <div className="p-8 space-y-4">
          <Link to="/activities" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"><ArrowLeft className="w-4 h-4" /> Back to Activities</Link>
          <h1 className="text-3xl font-extrabold text-slate-900">{item.activityName}</h1>
          <p className="text-xs text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4 text-teal-600" /> {item.durationHours || 2} hours · {item.location}</p>
          <p className="text-sm text-slate-600">{item.description || item.notes}</p>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div><span className="text-xs text-slate-400 block">Per Person</span><span className="text-2xl font-extrabold text-slate-900">{formatCurrency(item.costs)}</span></div>
            <Button variant="coral" onClick={() => navigate('/plan-trip')}>Add in Trip Builder</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FoodListPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    catalogueApi.getFood().then((d) => setItems(Array.isArray(d) ? d : [])).finally(() => setLoading(false));
  }, []);

  const cuisines = useMemo(() => {
    const set = new Set(items.map((f) => f.cuisineType).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [items]);

  const foodTypes = useMemo(() => {
    const set = new Set(items.map((f) => f.foodType).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((f) => {
      if (cuisineFilter !== 'ALL' && f.cuisineType !== cuisineFilter) return false;
      if (typeFilter !== 'ALL' && f.foodType !== typeFilter) return false;
      if (q) {
        const hay = `${f.restaurantName || ''} ${f.cuisineType || ''} ${f.foodType || ''} ${f.mealPlan || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.cost || 0) - Number(a.cost || 0));
    return list;
  }, [items, search, cuisineFilter, typeFilter, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-20">
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-500 mb-1">Dining Catalogue</p>
            <h1 className="text-3xl font-extrabold text-slate-900">Food &amp; Restaurants</h1>
            <p className="text-sm text-slate-500 mt-1">Showing {filtered.length} of {items.length} regional dining spots</p>
          </div>
          <Button onClick={() => navigate('/plan-trip')}>Plan a Trip <ArrowRight className="w-4 h-4" /></Button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurant or cuisine..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {cuisines.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Cuisines' : c}</option>)}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {foodTypes.map((t) => <option key={t} value={t}>{t === 'ALL' ? 'All Dietary Types' : t}</option>)}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {loading ? <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div> :
         filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-semibold mb-3">No dining options match your current filters.</p>
            <Button variant="outline" onClick={() => { setSearch(''); setCuisineFilter('ALL'); setTypeFilter('ALL'); setSortBy('featured'); }}>
              Reset Filters
            </Button>
          </div>
         ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((f) => (
              <div key={f.foodId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
                <img
                  src={f.imageUrl || getFoodImage(f.cuisineType, f.foodType, f.foodId)}
                  alt={f.restaurantName}
                  onError={handleImgError}
                  className="h-44 w-full object-cover"
                />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge tone="coral">{f.cuisineType || f.foodType}</Badge>
                    {f.mealPlan && <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1"><Utensils className="w-3 h-3" /> {f.mealPlan}</span>}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.restaurantName}</h3>
                  <p className="text-xs text-slate-500 mb-4 flex-1">{f.foodType}</p>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">{formatCurrency(f.cost)}<span className="text-xs font-normal text-slate-500">/meal</span></span>
                    <button
                      type="button"
                      onClick={() => navigate('/plan-trip')}
                      className="text-xs font-bold text-teal-600 hover:underline"
                    >
                      Add to Trip
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};
