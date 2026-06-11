import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchHotels, createBooking } from '../services/api';
import { ArrowLeft, MapPin, Building, CalendarDays, Star, IndianRupee } from 'lucide-react';

const HotelDetail = () => {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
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
      
      const tripId = hotel.trip?.tripId || 1;
      
      const res = await createBooking({
        user: { userId: safeId },
        trip: { tripId: tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: 'PENDING'
      });

      if (res?.bookingId) {
        localStorage.setItem('pendingBookingId', res.bookingId);
        localStorage.setItem('selectedHotel', JSON.stringify(hotel));
        navigate(`/customize-trip/${tripId}`);
      }
    } catch (err) {
      console.error('Hotel booking failed:', err);
    }
  };

  useEffect(() => {
    const loadHotel = async () => {
      try {
        const data = await fetchHotels();
        const found = data.find(h => h.hotelId?.toString() === hotelId);
        if (found) {
          setHotel(found);
        } else {
          setError('Hotel not found or currently unavailable.');
        }
      } catch (err) {
        console.error('Error fetching hotel detail:', err);
        setError('Failed to load hotel details.');
      } finally {
        setLoading(false);
      }
    };
    loadHotel();
  }, [hotelId]);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500 animate-pulse">Loading hotel details...</div>;
  }

  if (error || !hotel) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-red-500">{error}</div>;
  }

  const rawCostPerNight = Number(hotel.costPerNight || 0);
  const rawTotalCost = Number(hotel.totalHotelCost || 0);

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <Link to="/hotels" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-[#0A66C2] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Hotels
        </Link>

        {/* Hero Image Block */}
        <div className="w-full h-[400px] rounded-t-3xl overflow-hidden bg-gray-200 relative">
           <img 
              src="https://images.unsplash.com/photo-1566073171526-873130284fcd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80" 
              alt={hotel.hotelName} 
              className="w-full h-full object-cover"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent"></div>
           <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
              <div>
                 <span className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center shadow-lg border border-gray-100 mb-4 w-max">
                   <Star className="w-4 h-4 text-amber-500 fill-amber-500 mr-1.5" />
                   <span className="text-sm font-black text-gray-800">{Number(hotel.starRating || 0).toFixed(1)} Stars</span>
                 </span>
                 <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                   {hotel.hotelName}
                 </h1>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-b-3xl shadow-sm border border-gray-100 overflow-hidden border-t-0 p-8 md:p-12 mb-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
              <div className="space-y-4">
                <div className="flex items-center text-gray-600 font-medium">
                  <MapPin className="w-5 h-5 mr-3 text-gray-400" />
                  {hotel.address || hotel.city || 'Address unavailable'}
                </div>
                <div className="flex items-center text-gray-600 font-medium">
                  <CalendarDays className="w-5 h-5 mr-3 text-gray-400" />
                  {hotel.totalDays || 1} Night(s) Stay Duration
                </div>
                {hotel.mealPlan && (
                  <div className="flex items-center text-gray-600 font-medium">
                    <Building className="w-5 h-5 mr-3 text-gray-400" />
                    Meal Plan: {hotel.mealPlan}
                  </div>
                )}
              </div>
              
              <div className="bg-blue-50 border border-blue-100 px-6 py-5 rounded-2xl flex flex-col items-center justify-center min-w-[200px] text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-[#0A66C2] mb-1">Total Stay Cost</span>
                <span className="text-3xl font-black text-gray-900 flex items-center mb-1">
                  <IndianRupee className="w-6 h-6 mr-1" />
                  {rawTotalCost.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-blue-500 font-medium">₹{rawCostPerNight.toLocaleString('en-IN')} per night</span>
              </div>
            </div>

            <hr className="border-gray-100 my-8"/>

            <div className="prose prose-lg text-gray-600 font-medium max-w-none mb-10">
              <h3 className="text-xl font-bold text-gray-900 mb-4">About the Property</h3>
              <p className="leading-relaxed">
                Enjoy premium hospitality at {hotel.hotelName}, featuring world-class amenities right in the heart of {hotel.city || 'your destination'}. 
                Experience a blend of comfort, elegance, and outstanding service. Contact our concierge to verify availability and special arrangements.
              </p>
            </div>

            <button 
              onClick={handleBookNow}
              className="w-full bg-[#0A66C2] hover:bg-blue-700 text-white px-8 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-3"
            >
              Book This Stay Now
            </button>
            
        </div>
      </div>
    </div>
  );
};

export default HotelDetail;
