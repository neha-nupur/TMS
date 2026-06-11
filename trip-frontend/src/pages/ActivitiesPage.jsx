import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { fetchActivities, createBooking } from '../services/api';
import { 
  MapPin, Clock, ArrowRight, Search, 
  Map, Filter, CalendarDays, Plus, PlusCircle, CheckCircle2
} from 'lucide-react';

const API_BASE_URL = '/api';

const ActivitiesPage = () => {
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { type: routeParam } = useParams();

  // Selected State
  const [selectedActivities, setSelectedActivities] = useState(() => {
    try {
      const saved = localStorage.getItem("selectedActivities");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Filters
  const [activeCategory, setActiveCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [priceRange, setPriceRange] = useState('');

  const categories = [
    'All',
    'Adventure',
    'Cultural',
    'Water',
    'Food'
  ];

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const data = await fetchActivities();
        const validActivities = data.filter(a => a);
        setActivities(validActivities);
        setFilteredActivities(validActivities);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching activities:', err);
        setError('Failed to load activities. Please try again later.');
        setLoading(false);
      }
    };

    loadActivities();
  }, []);

  // Filter effect
  useEffect(() => {
    let result = activities;

    // Category Filter 
    if (activeCategory !== 'All') {
      result = result.filter(activity => {
        const searchString = `${activity.activityName} ${activity.notes}`.toLowerCase();
        return searchString.includes(activeCategory.toLowerCase().replace(' activities', '').replace(' experiences', ''));
      });
    }

    // Location Filter
    if (locationFilter) {
       result = result.filter(activity => 
        (activity.location || '').toLowerCase().includes(locationFilter.toLowerCase())
       );
    }

    // Price Filter
    if (priceRange === 'low') {
        result = result.filter(activity => activity.costs < 5000);
    } else if (priceRange === 'medium') {
        result = result.filter(activity => activity.costs >= 5000 && activity.costs <= 15000);
    } else if (priceRange === 'high') {
        result = result.filter(activity => activity.costs > 15000);
    }

    // Filter by routeParam if it represents a tripId
    if (routeParam && !isNaN(routeParam)) {
        result = result.filter(activity => activity.trip?.tripId?.toString() === routeParam.toString());
    }

    setFilteredActivities(result);
  }, [activities, activeCategory, locationFilter, priceRange, routeParam]);

  const handleAddActivity = async (activity) => {
    const userData = localStorage.getItem('loggedInUser');
    if (!userData) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      const rawId = parseInt(user.userId);
      const safeId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
      
      const tripId = activity.trip?.tripId || 1;
      
      const res = await createBooking({
        user: { userId: safeId },
        trip: { tripId: tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: 'PENDING'
      });

      if (res?.bookingId) {
        localStorage.setItem('pendingBookingId', res.bookingId);
        // Add this activity to selected activities in localStorage
        const saved = localStorage.getItem("selectedActivities");
        const existing = saved ? JSON.parse(saved) : [];
        if (!existing.some(a => a.activityId === activity.activityId)) {
          localStorage.setItem("selectedActivities", JSON.stringify([...existing, activity]));
        }
        navigate(`/customize-trip/${tripId}`);
      }
    } catch (err) {
      console.error('Individual activity booking failed:', err);
    }
  };

  const isActivitySelected = (activityId) => {
    return selectedActivities.some(a => a.activityId === activityId);
  };


  const formatCurrency = (amount) => {
    const validAmount = amount > 0 ? amount : 2499;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(validAmount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Any dates';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getImageForCategory = (activity) => {
    const searchString = `${activity.activityName} ${activity.notes}`.toLowerCase();
    
    if (searchString.includes('water') || searchString.includes('scuba') || searchString.includes('dive') || searchString.includes('swim') || searchString.includes('sea')) {
      return '/images/activities/activity_water_1775393792109.png';
    } else if (searchString.includes('food') || searchString.includes('cook') || searchString.includes('taste') || searchString.includes('market') || searchString.includes('tour')) {
      // Assuming Food or Kitchen tours might match
      return '/images/activities/activity_food_1775394663156.png';
    } else if (searchString.includes('cultur') || searchString.includes('temple') || searchString.includes('walk') || searchString.includes('history') || searchString.includes('traditional')) {
      return '/images/activities/activity_cultural_1775394220615.png';
    } else {
       // Generic Adventure / Relax
       return '/images/activities/hero_adventure_activities_1775393721909.png';
    }
  };

  const getTagForActivity = (activity) => {
     const searchString = `${activity.activityName} ${activity.notes}`.toLowerCase();
     if (searchString.includes('water') || searchString.includes('sea') || searchString.includes('dive')) return 'Water Activities';
     if (searchString.includes('food') || searchString.includes('kitchen') || searchString.includes('taste')) return 'Food Experiences';
     if (searchString.includes('cultur') || searchString.includes('temple') || searchString.includes('zen') || searchString.includes('history')) return 'Cultural';
     if (searchString.includes('relax') || searchString.includes('spa')) return 'Relaxation';
     return 'Adventure';
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* 1. Hero Section */}
      <section className="relative h-[65vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/activities/hero_adventure_activities_1775393721909.png" 
            alt="Adventure Travel" 
            className="w-full h-full object-cover object-center"
          />
          {/* Softer overlay for a premium look */}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/50 to-transparent"></div>
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-24 text-white">
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight leading-tight">
              Explore <br className="hidden md:block"/> Activities
            </h1>
            <p className="text-lg md:text-xl text-gray-200 mb-10 leading-relaxed font-medium">
              Discover unforgettable experiences curated for your journey. From high-altitude adventures to hidden local gems.
            </p>
            <Link to="/trips" className="inline-flex items-center bg-[#0A66C2] hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 group">
              Explore Trips
              <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Filter / Category Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-gray-100">
          
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                  activeCategory === category 
                    ? 'bg-[#8B4513] text-white shadow-md' // giving a soft premium earthy brown for contrast
                    : 'bg-gray-100/80 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
             <div className="relative flex-1 md:w-48">
               <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
               <input 
                 type="text" 
                 placeholder="Location" 
                 value={locationFilter}
                 onChange={(e) => setLocationFilter(e.target.value)}
                 className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-[#0A66C2]"
               />
             </div>
             
             <div className="relative md:w-36">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <Filter className="w-4 h-4 text-gray-400" />
               </div>
               <select
                 value={priceRange}
                 onChange={(e) => setPriceRange(e.target.value)}
                 className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-[#0A66C2] appearance-none"
               >
                 <option value="">Price Range</option>
                 <option value="low">Under ₹5K</option>
                 <option value="medium">₹5K - ₹15K</option>
                 <option value="high">Above ₹15K</option>
               </select>
             </div>
          </div>

        </div>
      </section>

      {/* 3. Activities Grid Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-[450px] w-full animate-pulse flex flex-col p-4 shadow-sm border border-gray-100">
                <div className="w-full h-48 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                <div className="mt-auto flex justify-between">
                  <div className="h-10 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-10 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
            <div className="bg-red-50 text-red-600 p-8 rounded-2xl text-center font-bold border border-red-100 flex flex-col items-center">
              <CheckCircle2 className="w-10 h-10 mb-2 opacity-50" />
              {error}
            </div>
        ) : filteredActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">No activities available</h3>
            <p className="text-gray-500 font-medium">We couldn't find any activities matching your current filters. Try adjusting your location or price range.</p>
            <button 
              onClick={() => {
                setActiveCategory('All');
                setLocationFilter('');
                setPriceRange('');
              }}
              className="mt-6 px-6 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredActivities.map((activity) => (
              <div key={activity.activityId} className="group bg-white rounded-[24px] overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                
                <div className="relative h-48 overflow-hidden rounded-xl m-2 bg-gray-100">
                   <img 
                    src={getImageForCategory(activity)} 
                    alt={activity.activityName} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=800'; }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-gray-900 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                      {getTagForActivity(activity)}
                    </span>
                  </div>
                  {isActivitySelected(activity.activityId) && (
                    <div className="absolute top-4 right-4">
                      <span className="bg-green-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Added
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900 leading-tight">
                      {activity.activityName}
                    </h3>
                    <div className="bg-blue-50 text-[#0A66C2] font-black text-lg px-2 rounded-lg">
                      {formatCurrency(activity.costs)}
                    </div>
                  </div>

                  <div className="flex items-center text-gray-500 text-xs font-medium space-x-4 mb-4 mt-2">
                    <div className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-gray-400" />
                      {activity.location || 'Various'}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1 text-gray-400" />
                      {activity.durationHours ? `${Math.round(activity.durationHours)} hours` : 'Flexible'}
                    </div>
                  </div>

                  <div className="flex items-center text-gray-500 text-xs font-medium mb-4 pb-4 border-b border-gray-50">
                     <CalendarDays className="w-3.5 h-3.5 mr-1 text-gray-400" />
                     {formatDate(activity.activityDate)}
                  </div>

                  <p className="text-gray-600 text-sm font-medium line-clamp-2 mb-6">
                    {activity.notes || 'An amazing experience waiting to be discovered.'}
                  </p>

                  <div className="mt-auto flex gap-3">
                    <Link to={`/activity/${activity.activityId}`} className="flex-1 bg-[#0A66C2] hover:bg-blue-700 text-white rounded-xl py-2.5 text-center text-sm font-bold transition-all shadow-sm">
                      View Details
                    </Link>
                    <button 
                      onClick={() => handleAddActivity(activity)}
                      disabled={isActivitySelected(activity.activityId)}
                      className={`flex-[0.8] py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        isActivitySelected(activity.activityId)
                         ? 'bg-green-50 text-green-600 cursor-default'
                         : 'bg-gray-900 text-white hover:bg-[#0A66C2] shadow-lg shadow-gray-200 hover:shadow-blue-100'
                      }`}
                    >
                      {isActivitySelected(activity.activityId) ? 'Added' : 'Book Experience'}
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default ActivitiesPage;
