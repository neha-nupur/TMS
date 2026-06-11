import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchFood, createBooking } from '../services/api';
import { ArrowLeft, MapPin, CalendarDays, UtensilsCrossed, Clock, IndianRupee } from 'lucide-react';

const FoodDetail = () => {
  const { foodId } = useParams();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleBookNow = async () => {
    const userData = localStorage.getItem('loggedInUser');
    if (!userData) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      const rawId = parseInt(user.userId);
      const safeId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
      
      const tripId = food.trip?.tripId || 1;
      
      const res = await createBooking({
        user: { userId: safeId },
        trip: { tripId: tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: 'PENDING'
      });

      if (res?.bookingId) {
        localStorage.setItem('pendingBookingId', res.bookingId);
        const saved = localStorage.getItem("selectedFoodItems");
        const existing = saved ? JSON.parse(saved) : [];
        if (!existing.some(f => f.foodId === food.foodId)) {
          localStorage.setItem("selectedFoodItems", JSON.stringify([...existing, food]));
        }
        navigate(`/customize-trip/${tripId}`);
      }
    } catch (err) {
      console.error('Food booking failed:', err);
    }
  };

  useEffect(() => {
    const loadFood = async () => {
      try {
        const data = await fetchFood();
        const found = data.find(f => f?.foodId?.toString() === foodId);
        if (found) {
          setFood(found);
        } else {
          setError('Dining experience not found.');
        }
      } catch (err) {
        console.error('Error fetching food detail:', err);
        setError('Failed to load dining experience details.');
      } finally {
        setLoading(false);
      }
    };
    loadFood();
  }, [foodId]);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500 animate-pulse">Preparing your table...</div>;
  }

  if (error || !food) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-red-500">{error}</div>;
  }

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
      return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return 'Flexible Timings';
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <Link to="/food" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-[#0A66C2] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Culinary Map
        </Link>

        {/* Hero Image Block */}
        <div className="w-full h-[400px] rounded-t-[40px] overflow-hidden bg-gray-200 relative shadow-sm border border-gray-100 border-b-0">
           <img 
              src="https://upload.wikimedia.org/wikipedia/commons/5/58/Dal_Makhani_in_a_bowl.jpg" 
              alt={food.restaurantName} 
              className="w-full h-full object-cover"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/20 to-transparent"></div>
           <div className="absolute bottom-10 left-10 right-10 flex flex-col md:flex-row md:justify-between md:items-end gap-6">
              <div>
                 <span className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center shadow-lg mb-4 w-max">
                   <UtensilsCrossed className="w-4 h-4 text-[#8B4513] mr-1.5" />
                   <span className="text-xs font-black uppercase tracking-widest text-[#8B4513]">{food.cuisineType}</span>
                 </span>
                 <h1 className="text-4xl md:text-6xl font-black text-white leading-tight">
                   {food.restaurantName}
                 </h1>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-b-[40px] shadow-sm border border-gray-100 overflow-hidden border-t-0 p-8 md:p-12 mb-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-10">
              <div className="space-y-5">
                <div className="flex items-center text-gray-700 font-medium text-lg">
                  <Clock className="w-6 h-6 mr-3 text-gray-400" />
                  Reserved for {food.foodType}
                </div>
                <div className="flex items-center text-gray-700 font-medium text-lg">
                  <CalendarDays className="w-6 h-6 mr-3 text-gray-400" />
                  {formatDate(food.mealDate)}
                </div>
                {food.trip?.title && (
                   <div className="flex items-center text-gray-700 font-medium text-lg">
                     <MapPin className="w-6 h-6 mr-3 text-gray-400" />
                     Part of: {food.trip.title}
                   </div>
                )}
              </div>
              
              <div className="bg-[#8B4513]/5 border border-[#8B4513]/20 px-8 py-6 rounded-3xl flex flex-col items-center justify-center min-w-[220px] text-center">
                <span className="text-xs font-black uppercase tracking-widest text-[#8B4513] mb-2">Dining Cost</span>
                <span className="text-4xl font-black text-gray-900 flex items-center mb-1">
                  <IndianRupee className="w-7 h-7 mr-1 text-gray-600" />
                  {formatCurrency(food.cost).replace('₹', '')}
                </span>
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Per Person</span>
              </div>
            </div>

            <hr className="border-gray-100 my-8"/>

            <div className="prose prose-lg text-gray-600 font-medium max-w-none mb-10">
              <h3 className="text-2xl font-black text-gray-900 mb-4">About the Experience</h3>
              <p className="leading-relaxed">
                Immerse yourself in authentic flavors at <strong>{food.restaurantName}</strong>. 
                Known for its exquisite {food.cuisineType} preparations, this {food.foodType.toLowerCase()} curated experience 
                promises to be a highlight of your journey. Please check with your concierge for allergy or dietary requirements prior to arrival.
              </p>
            </div>

            <button 
              onClick={handleBookNow}
              className="w-full bg-[#0A66C2] hover:bg-blue-700 text-white px-8 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3"
            >
              Reserve Your Table Now
            </button>
            
        </div>
      </div>
    </div>
  );
};

export default FoodDetail;
