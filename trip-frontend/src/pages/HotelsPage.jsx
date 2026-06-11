import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { 
  MapPin, Star, CalendarDays, IndianRupee, Search, 
  ChevronDown, Filter, Building, CheckCircle2, Plus
} from 'lucide-react';
import { fetchHotels, createBooking } from '../services/api';
import Footer from '../components/Footer';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1542314831-c6a4d1409e50?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80';

// Providing a variety of fallback images so it feels like real "different" hotels
const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1566073171526-873130284fcd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1551882547-ff40c0d5b9af?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1596436889106-be35e843f6a6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
];

const HotelsPage = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { tripId: routeTripId } = useParams();

  const [selectedHotels, setSelectedHotels] = useState(() => {
    try {
      const saved = localStorage.getItem("selectedHotels");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleAddHotel = async (hotel) => {
    const userData = localStorage.getItem('loggedInUser');
    if (!userData) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      const rawId = parseInt(user.userId);
      const safeId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
      
      // Create a booking for the trip this hotel belongs to
      const tripId = hotel.trip?.tripId || 1; // Fallback to trip 1 if missing
      
      const res = await createBooking({
        user: { userId: safeId },
        trip: { tripId: tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: 'PENDING'
      });

      if (res?.bookingId) {
        localStorage.setItem('pendingBookingId', res.bookingId);
        // Pre-select this hotel in localStorage for CustomizeTrip to pick up
        localStorage.setItem('selectedHotel', JSON.stringify(hotel));
        navigate(`/customize-trip/${tripId}`);
      }
    } catch (err) {
      console.error('Individual hotel booking failed:', err);
    }
  };

  const isHotelSelected = (hotelId) => {
    return selectedHotels.some(h => h.hotelId === hotelId);
  };

  // Temporary State (Pending Search Click)
  const [filters, setFilters] = useState({
    city: 'All',
    starRating: 'All',
    priceRange: 'All',
    duration: 'All',
    sort: 'Recommended'
  });

  // Applied State (Triggers the actual listing update)
  const [appliedFilters, setAppliedFilters] = useState({ ...filters });

  // Read URL params (if user clicks from sub-navbars like "Luxury Hotels" or "Budget Hotels")
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const category = params.get('category');
    
    if (category === 'luxury') {
      const preset = { ...filters, priceRange: 'Luxury (> ₹15,000)' };
      setFilters(preset);
      setAppliedFilters(preset);
    } else if (category === 'budget') {
      const preset = { ...filters, priceRange: 'Budget (< ₹5,000)' };
      setFilters(preset);
      setAppliedFilters(preset);
    }
    // empty dependency array below is intentional to only run on initial load or URL change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Fetch API Data
  useEffect(() => {
    const loadHotels = async () => {
      try {
        setLoading(true);
        const data = await fetchHotels();
        setHotels(data || []);
        setError(null);
      } catch (err) {
        console.error("Failed to load hotels", err);
        setError("Unable to load hotels at this time.");
      } finally {
        setLoading(false);
      }
    };
    loadHotels();
  }, []);

  // Compute distinct cities from the fetched data for the dropdown
  const cities = useMemo(() => {
    // Handling possible missing city fields or whitespace
    const uniqueCities = new Set(hotels.map(h => h.city ? h.city.trim() : null).filter(Boolean));
    return ['All', ...Array.from(uniqueCities)];
  }, [hotels]);

  // Handle Filter Change
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    // Auto-update sort immediately for better UX
    if (key === 'sort') {
      setAppliedFilters(prev => ({ ...prev, sort: value }));
    }
  };

  // Explicit Search Button trigger
  const handleSearch = () => {
    setAppliedFilters({ ...filters });
  };

  // Filter and Sort Logic using appliedFilters
  const processedHotels = useMemo(() => {
    if (!hotels) return [];
    let result = [...hotels];

    // City Filter
    if (appliedFilters.city !== 'All') {
      result = result.filter(h => h.city && h.city.trim() === appliedFilters.city);
    }

    // Star Rating Filter
    if (appliedFilters.starRating !== 'All') {
      const targetRating = parseInt(appliedFilters.starRating, 10);
      result = result.filter(h => Math.round(h.starRating || 0) === targetRating);
    }

    // Price Range Filter
    if (appliedFilters.priceRange !== 'All') {
      if (appliedFilters.priceRange === 'Budget (< ₹5,000)') {
        result = result.filter(h => Number(h.costPerNight || 0) < 5000);
      } else if (appliedFilters.priceRange === 'Standard (₹5,000 - ₹15,000)') {
        result = result.filter(h => Number(h.costPerNight || 0) >= 5000 && Number(h.costPerNight || 0) <= 15000);
      } else if (appliedFilters.priceRange === 'Luxury (> ₹15,000)') {
        result = result.filter(h => Number(h.costPerNight || 0) > 15000);
      }
    }

    // Duration Filter
    if (appliedFilters.duration !== 'All') {
      if (appliedFilters.duration === 'Short (1-2 Days)') {
        result = result.filter(h => (h.totalDays || 0) <= 2);
      } else if (appliedFilters.duration === 'Medium (3-5 Days)') {
        result = result.filter(h => (h.totalDays || 0) >= 3 && (h.totalDays || 0) <= 5);
      } else if (appliedFilters.duration === 'Long (6+ Days)') {
        result = result.filter(h => (h.totalDays || 0) > 5);
      }
    }

    // Sorting
    if (appliedFilters.sort === 'Price Low to High') {
      result.sort((a, b) => Number(a.costPerNight || 0) - Number(b.costPerNight || 0));
    } else if (appliedFilters.sort === 'Price High to Low') {
      result.sort((a, b) => Number(b.costPerNight || 0) - Number(a.costPerNight || 0));
    } else if (appliedFilters.sort === 'Rating (Highest)') {
      result.sort((a, b) => (b.starRating || 0) - (a.starRating || 0));
    }

    // Trip ID Filter
    if (routeTripId && !isNaN(routeTripId)) {
      result = result.filter(h => h.trip?.tripId?.toString() === routeTripId.toString());
    }

    return result;
  }, [hotels, appliedFilters, routeTripId]);

  // Handle Reset Features
  const clearFilters = () => {
    const defaultState = { city: 'All', starRating: 'All', priceRange: 'All', duration: 'All', sort: 'Recommended' };
    setFilters(defaultState);
    setAppliedFilters(defaultState);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-6 bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0A66C2] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-24 px-6 bg-gray-50 flex flex-col items-center justify-center">
        <Building className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <button onClick={() => window.location.reload()} className="bg-[#0A66C2] text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 1. Hero Section */}
      <section className="relative pt-32 pb-40 px-6 lg:px-12 bg-gray-900 border-b-8 border-[#0A66C2]">
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src={HERO_IMAGE} 
            alt="Find Your Perfect Stay" 
            className="w-full h-full object-cover object-center opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto flex flex-col items-start justify-center text-left">
          <span className="inline-block py-1 px-3 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-black tracking-widest uppercase mb-6 backdrop-blur-md">
            Premium Accommodation
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tight max-w-3xl">
            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Perfect Stay</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl font-medium leading-relaxed">
            Explore handpicked luxury hotels and serene retreats for your next extraordinary journey across the globe.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 -mt-24 relative z-20">
        
        {/* 2. Filter Bar */}
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-6 mb-12 border border-gray-100 flex flex-col lg:flex-row gap-4 items-end backdrop-blur-sm">
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full lg:flex-1">
            {/* Filter: City */}
            <div className="space-y-1.5 flex flex-col z-10 w-full relative group">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 pl-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 appearance-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2] outline-none transition-all cursor-pointer relative z-20 hover:border-blue-300"
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                >
                  <option value="All">Select City</option>
                  {cities.filter(c => c !== 'All').map((city, i) => (
                    <option key={i} value={city}>{city}</option>
                  ))}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-30 pointer-events-none group-focus-within:text-[#0A66C2]">
                  <ChevronDown className="w-4 h-4 text-gray-400 transition-colors" />
                </div>
              </div>
            </div>

            {/* Filter: Star Rating */}
            <div className="space-y-1.5 flex flex-col z-10 w-full relative group">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 pl-1">Star Rating</label>
              <div className="relative">
                <Star className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 appearance-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2] outline-none transition-all cursor-pointer relative z-20 hover:border-blue-300"
                  value={filters.starRating}
                  onChange={(e) => handleFilterChange('starRating', e.target.value)}
                >
                  <option value="All">Any Rating</option>
                  {[5, 4, 3].map(rating => <option key={rating} value={rating}>{rating} Stars</option>)}
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-30 pointer-events-none group-focus-within:text-[#0A66C2]">
                  <ChevronDown className="w-4 h-4 text-gray-400 transition-colors" />
                </div>
              </div>
            </div>

            {/* Filter: Price Range */}
            <div className="space-y-1.5 flex flex-col z-10 w-full relative group">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 pl-1">Price Range</label>
              <div className="relative">
                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 appearance-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2] outline-none transition-all cursor-pointer relative z-20 hover:border-blue-300"
                  value={filters.priceRange}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                >
                  <option value="All">Any Budget</option>
                  <option value="Budget (< ₹5,000)">Budget (&lt; ₹5,000)</option>
                  <option value="Standard (₹5,000 - ₹15,000)">Standard (₹5,000 - ₹15,000)</option>
                  <option value="Luxury (> ₹15,000)">Luxury (&gt; ₹15,000)</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-30 pointer-events-none group-focus-within:text-[#0A66C2]">
                  <ChevronDown className="w-4 h-4 text-gray-400 transition-colors" />
                </div>
              </div>
            </div>

            {/* Filter: Duration */}
            <div className="space-y-1.5 flex flex-col z-10 w-full relative group">
              <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500 pl-1">Duration</label>
              <div className="relative">
                <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select 
                  className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 appearance-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2] outline-none transition-all cursor-pointer relative z-20 hover:border-blue-300"
                  value={filters.duration}
                  onChange={(e) => handleFilterChange('duration', e.target.value)}
                >
                  <option value="All">Total Days</option>
                  <option value="Short (1-2 Days)">Short (1-2 Days)</option>
                  <option value="Medium (3-5 Days)">Medium (3-5 Days)</option>
                  <option value="Long (6+ Days)">Long (6+ Days)</option>
                </select>
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-30 pointer-events-none group-focus-within:text-[#0A66C2]">
                  <ChevronDown className="w-4 h-4 text-gray-400 transition-colors" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Action Area (Search Button) */}
          <div className="w-full lg:w-48 flex-shrink-0 flex items-end">
            <button 
              onClick={handleSearch}
              className="w-full bg-[#0A66C2] hover:bg-[#004182] text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-lg hover:shadow-blue-200/50 flex items-center justify-center space-x-2 relative z-30"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </div>

        {/* Sorting header */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Exclusive Stays</h2>
            <p className="text-sm font-medium text-gray-500 mt-1">
              Found {processedHotels.length} {processedHotels.length === 1 ? 'hotel' : 'hotels'}
            </p>
          </div>
          <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm relative group">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Sort By:</span>
            <div className="relative">
              <select 
                className="text-sm font-bold text-[#0A66C2] bg-transparent outline-none cursor-pointer appearance-none pr-5 relative z-20"
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <option value="Recommended">Recommended</option>
                <option value="Price Low to High">Price: Low to High</option>
                <option value="Price High to Low">Price: High to Low</option>
                <option value="Rating (Highest)">Rating: Highest</option>
              </select>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-[#0A66C2]">
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Hotels Grid */}
        {processedHotels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {processedHotels.map((hotel) => (
              <HotelCard 
                key={hotel.hotelId} 
                hotel={hotel} 
                isSelected={isHotelSelected(hotel.hotelId)}
                onAdd={() => handleAddHotel(hotel)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800">No hotels found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your search criteria to see more options.</p>
            <button 
              onClick={clearFilters}
              className="mt-6 text-[#0A66C2] font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}

      </div>
      <Footer />
    </div>
  );
};

// --- Sub-component: Hotel Card ---
const HotelCard = ({ hotel, isSelected, onAdd }) => {
  const rating = Math.round(hotel.starRating || 0);
  
  // Safely parse pricing into proper Number references before display
  const rawCostPerNight = Number(hotel.costPerNight || 0);
  const rawTotalCost = Number(hotel.totalHotelCost || 0);
  
  // Distribute image variety across cards based on ID
  const imageIndex = (hotel.hotelId || 1) % HOTEL_IMAGES.length;
  const displayImage = HOTEL_IMAGES[imageIndex];
  
  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300 flex flex-col hover:-translate-y-1">
      {/* Visual Header */}
      <div className="relative h-56 overflow-hidden bg-gray-200">
        <img 
          src={displayImage} 
          alt={hotel.hotelName} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1566073171526-873130284fcd?q=80&w=800'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent"></div>
        
        {/* Rating Badge */}
        {rating > 0 && (
          <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-full flex items-center shadow-lg border border-gray-100">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 mr-1" />
            <span className="text-[11px] font-black text-gray-800">{Number(hotel.starRating).toFixed(1)}</span>
          </div>
        )}

        {/* Trip Indicator (if linked to a specific trip) */}
        {hotel.trip && hotel.trip.title && !isSelected && (
          <div className="absolute top-4 left-4 bg-gray-900/80 backdrop-blur-md px-3 py-1.5 rounded-full">
            <span className="text-[10px] font-bold text-white uppercase tracking-widest truncate max-w-[150px] inline-block">
              {hotel.trip.title}
            </span>
          </div>
        )}

        {/* Added Badge */}
        {isSelected && (
          <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1.5 rounded-full flex items-center shadow-md">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">Added</span>
          </div>
        )}
      </div>

      {/* Card Content Area */}
      <div className="p-6 flex flex-col flex-1">
        
        <div className="mb-4">
          <h3 className="text-xl font-black text-gray-900 leading-tight mb-2 group-hover:text-[#0A66C2] transition-colors line-clamp-1">
            {hotel.hotelName || 'Luxury Hotel'}
          </h3>
          <div className="flex items-center text-sm font-medium text-gray-500 mb-1">
            <MapPin className="w-4 h-4 mr-1.5 text-gray-400" />
            {hotel.city?.trim() || 'Location unavailable'}
          </div>
          {hotel.address && (
            <p className="text-xs text-gray-400 line-clamp-1 pl-5">
              {hotel.address}
            </p>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-gray-100 mt-auto mb-5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Per Night</p>
            <p className="font-bold text-gray-900 flex items-center">
              <IndianRupee className="w-3.5 h-3.5 mr-0.5 text-gray-500" />
              {rawCostPerNight.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-1">Duration</p>
            <p className="font-bold text-gray-900 flex items-center">
              <CalendarDays className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
              {hotel.totalDays || 0} {(hotel.totalDays || 0) === 1 ? 'Day' : 'Days'}
            </p>
          </div>
        </div>

        {/* Footer Area */}
        <div className="flex items-center justify-between mt-auto">
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-[#0A66C2] mb-0.5">Total Cost</p>
            <p className="text-2xl font-black text-gray-900 flex items-center tracking-tight">
              <IndianRupee className="w-5 h-5 mr-0.5 text-gray-600" />
              {rawTotalCost.toLocaleString('en-IN')}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Link 
              to={`/hotel/${hotel.hotelId}`} 
              className="px-5 py-2.5 bg-gray-100 hover:bg-[#0A66C2] text-gray-700 hover:text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 border border-gray-200"
            >
              Details
            </Link>
            <button
              onClick={onAdd}
              disabled={isSelected}
              className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                isSelected 
                  ? 'bg-green-50 text-green-600 cursor-default border-green-200'
                  : 'bg-gray-900 text-white hover:bg-[#0A66C2] shadow-lg shadow-gray-200 hover:shadow-blue-100 active:scale-95'
              }`}
            >
              {isSelected ? 'Added' : 'Book Now'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HotelsPage;
