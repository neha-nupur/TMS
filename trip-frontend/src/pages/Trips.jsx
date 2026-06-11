import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchTrips, createBooking } from '../services/api';
import {
  Search, Loader2, AlertCircle, RefreshCw, MapPin, Star,
  Clock, Users, SlidersHorizontal, ChevronDown, X, Filter
} from 'lucide-react';
import Footer from '../components/Footer';

const Trips = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingId, setBookingId] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState(searchParams.get('destination') || '');
  const [priceMax, setPriceMax] = useState(200000);
  const [duration, setDuration] = useState('all');
  const [rating, setRating] = useState('all');
  const [tripType, setTripType] = useState(searchParams.get('type') || '');
  const [season, setSeason] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const loadTrips = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTrips();
      setTrips(data);
    } catch {
      setError('Connection to backend failed. Please ensure your Spring Boot server is running and accessible.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTrips(); }, []);

  const handleSelectTrip = async (trip) => {
    const userData = localStorage.getItem('loggedInUser');
    if (!userData) {
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userData);
      const rawId = parseInt(user.userId);
      const safeId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
      const res = await createBooking({
        user: { userId: safeId },
        trip: { tripId: trip.tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: 'PENDING'
      });
      if (res?.bookingId) {
        localStorage.setItem('pendingBookingId', res.bookingId);
        navigate(`/customize-trip/${trip.tripId}`);
      }
    } catch (err) {
      console.error('Booking failed:', err);
    }
  };

  // Apply filters
  const filteredTrips = trips.filter(trip => {
    const matchSearch = !searchTerm ||
      trip.tripTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trip.destination?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPrice = (trip.price || 0) <= priceMax;
    const matchType = !tripType || trip.tripType?.toLowerCase().includes(tripType.toLowerCase()) ||
      trip.purposeOfTravel?.toLowerCase().includes(tripType.toLowerCase());
    const matchSeason = !season || trip.season?.toLowerCase().includes(season.toLowerCase());
    const matchRating = rating === 'all' || parseFloat(trip.rating || 4.8) >= parseFloat(rating);
    const days = trip.startDate && trip.endDate
      ? Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000)
      : 7;
    const matchDuration =
      duration === 'all' ? true :
      duration === '1-5' ? days <= 5 :
      duration === '6-10' ? (days >= 6 && days <= 10) :
      duration === '11+' ? days >= 11 : true;

    return matchSearch && matchPrice && matchType && matchSeason && matchRating && matchDuration;
  });

  const FilterSidebar = () => (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sticky top-28 space-y-7">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Refine Results
        </h2>

        {/* Search */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Destination</p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-900">Price Range</p>
            <p className="text-[10px] font-black text-[#0A66C2]">₹{priceMax.toLocaleString('en-IN')}</p>
          </div>
          <input
            type="range"
            min="5000"
            max="200000"
            step="1000"
            value={priceMax}
            onChange={e => setPriceMax(parseInt(e.target.value))}
            className="w-full accent-[#0A66C2]"
          />
          <div className="flex justify-between text-[9px] text-gray-400 font-bold mt-1">
            <span>₹5K</span><span>₹2L</span>
          </div>
        </div>

        {/* Duration */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Duration</p>
          <div className="flex flex-wrap gap-2">
            {[{ id: 'all', label: 'Any' }, { id: '1-5', label: '2–5 Days' }, { id: '6-10', label: '6–10 Days' }, { id: '11+', label: '11+ Days' }].map(d => (
              <button key={d.id}
                onClick={() => setDuration(d.id)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${duration === d.id ? 'bg-[#0A66C2] text-white shadow-md shadow-blue-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Guest Rating */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Guest Rating</p>
          <div className="space-y-2">
            {[{ id: 'all', label: 'Any Rating' }, { id: '4.5', label: '4.5+ Exceptional' }, { id: '4.0', label: '4.0+ Superior' }].map(r => (
              <label key={r.id} className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${rating === r.id ? 'border-[#0A66C2] bg-[#0A66C2]' : 'border-gray-200 group-hover:border-blue-200'}`}
                  onClick={() => setRating(r.id)}>
                  {rating === r.id && <div className="w-2 h-2 bg-white rounded-sm" />}
                </div>
                <span className="text-xs font-semibold text-gray-600">{r.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Trip Type */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Journey Type</p>
          <div className="space-y-1">
            {['Adventure', 'Family', 'College', 'Trekking', 'Seasonal', 'Nature'].map(type => (
              <button key={type}
                onClick={() => setTripType(tripType === type.toLowerCase() ? '' : type.toLowerCase())}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${tripType === type.toLowerCase() ? 'bg-blue-50 text-[#0A66C2] border border-blue-100' : 'text-gray-600 hover:bg-gray-50'}`}>
                {type}
                {tripType === type.toLowerCase() && <X className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>

        {/* Season */}
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Season</p>
          <div className="flex flex-wrap gap-2">
            {['Summer', 'Winter', 'Monsoon', 'Spring'].map(s => (
              <button key={s}
                onClick={() => setSeason(season === s ? '' : s)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${season === s ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-amber-50 hover:text-amber-600'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Reset */}
        <button
          onClick={() => { setSearchTerm(''); setPriceMax(200000); setDuration('all'); setRating('all'); setTripType(''); setSeason(''); }}
          className="w-full border border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-gray-700 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
        >
          Reset All Filters
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-outfit">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 md:px-12 pt-28 pb-10">
          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
            <span>Destinations</span>
            <span>›</span>
            <span className="text-[#0A66C2]">{searchTerm || 'All Trips'}</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-2">Curated Journeys</h1>
              <p className="text-gray-500 font-medium">
                {loading ? 'Loading...' : `${filteredTrips.length} trips found. Hand-selected by our digital concierges.`}
              </p>
            </div>
            {/* Mobile filter toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-sm"
            >
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar: always shown on lg+, toggle on mobile */}
          <div className={`lg:block ${sidebarOpen ? 'block' : 'hidden'}`}>
            <FilterSidebar />
          </div>

          {/* Trip Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-32">
                <Loader2 className="w-10 h-10 text-[#0A66C2] animate-spin mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing Journeys...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-red-100 text-center px-6">
                <AlertCircle className="w-12 h-12 text-red-400 mb-4" />
                <h3 className="text-xl font-black text-gray-900 mb-2">Backend Offline</h3>
                <p className="text-gray-500 text-sm mb-8 max-w-sm">{error}</p>
                <button onClick={loadTrips}
                  className="flex items-center gap-2 bg-[#0A66C2] text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest">
                  <RefreshCw className="w-4 h-4" /> Retry
                </button>
              </div>
            ) : filteredTrips.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-dashed border-gray-200 text-center">
                <Search className="w-12 h-12 text-gray-200 mb-4" />
                <h3 className="text-xl font-black text-gray-400 mb-2">No trips match your filters</h3>
                <button onClick={() => setSearchTerm('')}
                  className="bg-gray-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest mt-6">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filteredTrips.map(trip => {
                  const days = trip.startDate && trip.endDate
                    ? Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000)
                    : 7;
                  return (
                    <div key={trip.tripId}
                      className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
                      <div className="relative h-52 overflow-hidden">
                        <img
                          src={trip.image || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'}
                          alt={trip.tripTitle}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          onError={e => e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <span className="bg-white/90 backdrop-blur-sm text-[#0A66C2] text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg shadow-sm">
                            {trip.tripType || 'Premium'}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <span className="text-[10px] font-black">{trip.rating || '4.8'}</span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex items-center gap-1 text-[9px] text-[#0A66C2] font-black uppercase tracking-widest mb-1.5">
                          <MapPin className="w-2.5 h-2.5" /> {trip.destination}
                        </div>
                        <h3 className="text-lg font-black text-gray-900 mb-4 line-clamp-1 group-hover:text-[#0A66C2] transition-colors">
                          {trip.tripTitle}
                        </h3>

                        <div className="flex items-center gap-5 text-[10px] text-gray-500 font-semibold mb-5">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {days} Days
                          </span>
                          {trip.maxCapacity && (
                            <span className="flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5" /> Max {trip.maxCapacity} Guests
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-5 border-t border-gray-50">
                          <div>
                            <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Starting from</p>
                            <p className="text-2xl font-black text-[#0A66C2]">₹{(trip.price || 0).toLocaleString('en-IN')}</p>
                          </div>
                          <button
                            onClick={() => handleSelectTrip(trip)}
                            className="bg-[#0A66C2] hover:bg-[#004182] text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-md shadow-blue-100 active:scale-95"
                          >
                            Customize Trip
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Load more */}
            {!loading && !error && filteredTrips.length > 0 && (
              <div className="flex justify-center mt-12">
                <button onClick={loadTrips}
                  className="flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:text-[#0A66C2] hover:border-blue-200 px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-sm">
                  <ChevronDown className="w-4 h-4" /> Discover More Journeys
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Trips;
