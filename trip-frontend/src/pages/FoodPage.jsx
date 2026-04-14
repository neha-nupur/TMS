import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import axios from 'axios';
import { 
  CheckCircle2, Clock, MapPin, Search, CalendarDays, Filter, ChevronDown 
} from 'lucide-react';
import { getFoodImage } from '../services/assetHydration';

const API_BASE_URL = 'http://localhost:8080/api';

const CATEGORIES = [
  'All Flavors',
  'North Indian',
  'Coastal Soul',
  'Street Rituals',
  'Fine Dining',
  'Breakfast Spots'
];


const getBadge = (cuisine) => {
  const str = String(cuisine || '').toLowerCase();
  if (str.includes('fine')) return { text: 'Must Try', color: 'bg-amber-600' };
  if (str.includes('south') || str.includes('comfort')) return { text: 'Local Favorite', color: 'bg-blue-600' };
  if (str.includes('coastal') || str.includes('goan')) return { text: 'Coastal', color: 'bg-indigo-600' };
  if (str.includes('mughlai') || str.includes('tandoor')) return { text: 'Tandoor Master', color: 'bg-orange-600' };
  if (str.includes('fusion') || str.includes('modern')) return { text: 'Avant-Garde', color: 'bg-cyan-600' };
  return { text: 'Curated', color: 'bg-[#8B4513]' };
};

const FoodPage = () => {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { tripId: routeTripId } = useParams();

  const [activeCategory, setActiveCategory] = useState('All Flavors');

  // Newsletter State
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [msg, setMsg] = useState('');

  const handleSubscribe = async () => {
    if (!email) return;
    setStatus('loading');
    setMsg('');
    try {
      await axios.post('http://localhost:8080/api/subscribers', { email });
      setStatus('success');
      setMsg('Thank you for joining the Epicurean Circle!');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMsg(err.response?.data?.message || 'Failed to subscribe.');
    }
  };

  const [selectedFoodItems, setSelectedFoodItems] = useState(() => {
    try {
      const saved = localStorage.getItem("selectedFoodItems");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/food`);
        const valid = response.data.filter(f => f);
        setFoods(valid);
        setFilteredFoods(valid);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching foods:', err);
        setError('Failed to securely load the culinary experiences.');
        setLoading(false);
      }
    };
    fetchFoods();
  }, []);

  useEffect(() => {
    let result = foods;

    // Filter by route param
    if (routeTripId && !isNaN(routeTripId)) {
        result = result.filter(f => f.trip?.tripId?.toString() === routeTripId.toString());
    }

    // Filter by category
    if (activeCategory !== 'All Flavors') {
      result = result.filter(food => {
        const str = `${food.cuisineType || ''} ${food.restaurantName || ''}`.toLowerCase();
        if (activeCategory === 'North Indian') return str.includes('north') || str.includes('mughlai') || str.includes('rajasthan');
        if (activeCategory === 'Coastal Soul') return str.includes('coast') || str.includes('goan') || str.includes('sea');
        if (activeCategory === 'Street Rituals') return str.includes('street') || str.includes('chaat');
        if (activeCategory === 'Fine Dining') return str.includes('fine') || str.includes('fusion');
        if (activeCategory === 'Breakfast Spots') return str.includes('breakfast') || str.includes('south') || str.includes('comfort');
        return true;
      });
    }

    setFilteredFoods(result);
  }, [foods, activeCategory, routeTripId]);

  const handleAddFood = (food) => {
    const isSelected = selectedFoodItems.some(f => f.foodId === food.foodId);
    if (!isSelected) {
       const newFood = {
         foodId: food.foodId,
         restaurantName: food.restaurantName,
         cuisineType: food.cuisineType,
         foodType: food.foodType,
         mealDate: food.mealDate,
         cost: food.cost,
         tripId: food.trip?.tripId
       };
       const updated = [...selectedFoodItems, newFood];
       setSelectedFoodItems(updated);
       localStorage.setItem("selectedFoodItems", JSON.stringify(updated));
    }
  };

  const isFoodSelected = (foodId) => {
    return selectedFoodItems.some(f => f.foodId === foodId);
  };

  const formatCurrency = (amount) => {
    const validAmount = amount > 0 ? amount : 1499;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(validAmount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Flexible Timings';
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return 'Flexible Timings';
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Flexible Timings';
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      
      {/* Dynamic Header Section */}
      <div className="bg-white pt-32 pb-12 px-6 lg:px-12 border-b border-gray-100 shadow-sm relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8B4513] mb-4">The Culinary Concierge</p>
            <h1 className="text-5xl md:text-6xl font-black text-gray-900 leading-[1.1] mb-6 tracking-tight">
              Savor the Essence of Bharat.
            </h1>
            <p className="text-lg text-gray-500 font-medium">
              From the royal thalis of Rajasthan to the vibrant street flavors of Mumbai, 
              explore a curated map of India's most prestigious dining experiences.
            </p>
          </div>
          <div className="flex items-center gap-4">
             <button className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 transition">
               <Filter className="w-4 h-4 text-[#0A66C2]" /> Filters
             </button>
             <button className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 transition">
               Sort by: Featured <ChevronDown className="w-4 h-4 text-gray-400" />
             </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="max-w-7xl mx-auto mt-10 flex flex-wrap gap-3">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-5 py-2 rounded-full text-xs font-black tracking-wide transition-all ${
                activeCategory === category 
                  ? 'bg-[#8B4513] text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="animate-pulse bg-white p-4 h-[420px] rounded-[32px] border border-gray-100 flex flex-col">
                <div className="h-56 bg-gray-200 rounded-[24px] mb-4"></div>
                <div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-1/2 bg-gray-200 rounded mb-6"></div>
              </div>
            ))}
          </div>
        ) : error ? (
            <div className="text-center py-20 text-red-500 font-bold">{error}</div>
        ) : filteredFoods.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[32px] shadow-sm border border-gray-100">
             <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
             <h3 className="text-2xl font-black text-gray-900">No experiences found</h3>
             <p className="text-gray-500 mt-2 font-medium">Try checking a different flavor category or removing the trip filter.</p>
             <button onClick={() => setActiveCategory('All Flavors')} className="mt-6 text-[#0A66C2] font-bold underline">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFoods.map(food => {
              const bgBadge = getBadge(food.cuisineType);
              const selected = isFoodSelected(food.foodId);
              
              return (
                <div key={food.foodId} className="group bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-[0_20px_40px_rgb(0,0,0,0.06)] border border-gray-100 hover:-translate-y-1 transition-all duration-300 p-2 flex flex-col">
                  
                  <div className="relative h-48 overflow-hidden bg-gray-100 rounded-xl m-2">
                    <img 
                      src={getFoodImage(food.cuisineType, food.foodType, food.foodId)} 
                      alt={food.restaurantName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800'; }}
                    />
                    
                    {/* Dark gradient for price */}
                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-gray-900/60 to-transparent"></div>
                    
                    {/* Top tags */}
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                       {!selected && (
                         <div className={`${bgBadge.color} text-white px-3 py-1.5 rounded-full flex items-center shadow-md w-max`}>
                           <span className="text-[9px] font-black uppercase tracking-widest leading-none mt-[1px]">{bgBadge.text}</span>
                         </div>
                       )}
                       {selected && (
                         <div className="bg-green-500 text-white px-3 py-1.5 rounded-full flex items-center shadow-md w-max">
                           <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                           <span className="text-[9px] font-black uppercase tracking-widest leading-none mt-[1px]">Added</span>
                         </div>
                       )}
                    </div>

                    {/* Price tag on image */}
                    <div className="absolute bottom-4 right-4 bg-white px-4 py-2 rounded-2xl shadow-xl flex items-center font-black text-gray-900 text-lg">
                       {formatCurrency(food.cost)}
                    </div>
                  </div>

                  <div className="px-5 pt-6 pb-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#0A66C2]">
                        {food.cuisineType}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 flex items-center bg-gray-50 px-2 py-1 rounded-md">
                        {food.foodType === 'Breakfast' ? '🌅 Breakfast' : food.foodType === 'Lunch' ? '🍽️ Lunch' : '🌙 Dinner'}
                      </span>
                    </div>

                    <h3 className="text-xl font-black text-gray-900 mb-3 leading-tight line-clamp-1 group-hover:text-[#0A66C2] transition-colors">{food.restaurantName}</h3>
                    
                    <p className="text-sm text-gray-500 font-medium mb-6 line-clamp-2">
                       An exclusive dining experience at {food.restaurantName}. Contact our concierge for detailed menus and special dietary preparations.
                    </p>

                    <div className="flex items-center text-xs font-bold text-gray-400 mb-6 pb-6 border-b border-gray-50">
                       <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
                       {formatDate(food.mealDate)}
                    </div>

                    <div className="mt-auto flex gap-3">
                       <Link 
                          to={`/food/detail/${food.foodId}`} 
                          className="flex-[0.6] text-center border border-gray-200 text-gray-600 px-4 py-3 rounded-2xl font-bold text-sm hover:bg-gray-50 hover:text-gray-900 transition-colors"
                       >
                         View Details
                       </Link>
                       <button 
                          onClick={() => handleAddFood(food)}
                          disabled={selected}
                          className={`flex-1 px-4 py-3 rounded-2xl font-bold text-sm transition-all flex justify-center items-center ${
                            selected 
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-[#0A66C2] text-white hover:bg-blue-700 shadow-md shadow-blue-500/20'
                          }`}
                       >
                         {selected ? 'Added to Trip' : 'Add to Trip'}
                       </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Banner */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pb-24">
         <div className="bg-[#004182] rounded-[32px] p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 pattern-mesh-dots">
            <div className="relative z-10 max-w-lg">
               <h2 className="text-3xl font-black text-white mb-3">Join the Epicurean Circle</h2>
               <p className="text-blue-100 font-medium leading-relaxed">Receive exclusive invitations to "Chef's Table" events and hidden culinary gems across the sub-continent.</p>
            </div>
            <div className="relative z-10 w-full md:w-auto flex flex-col sm:flex-row gap-3">
               <input 
                  type="email" 
                  value={email}
                  onChange={(e) => {
                      setEmail(e.target.value);
                      if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="Enter your email" 
                  className="px-6 py-4 rounded-xl border-none font-medium min-w-[250px] outline-none" 
               />
               <button 
                  onClick={handleSubscribe}
                  disabled={status === 'loading' || status === 'success'}
                  className="bg-[#8B4513] hover:bg-[#68330e] text-white px-8 py-4 rounded-xl font-bold transition whitespace-nowrap disabled:opacity-70 flex items-center justify-center min-w-[140px]"
               >
                  {status === 'loading' ? 'Joining...' : status === 'success' ? 'Joined!' : 'Subscribe'}
               </button>
             </div>
          </div>
          {msg && <p className={`mt-3 text-sm font-bold text-center ${status === 'error' ? 'text-red-500' : 'text-green-600'}`}>{msg}</p>}
      </div>

      <Footer />
    </div>
  );
};

export default FoodPage;
