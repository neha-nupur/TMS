import React from 'react';
import { Star, MapPin, Calendar, Users, ArrowRight, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TripCard = ({ trip }) => {
  const navigate = useNavigate();

  // Destructure with default values to prevent "White Screen" crashes
  const {
    tripId,
    tripTitle = 'Exclusive Journey',
    destination = 'Global Destination',
    tripType = 'Signature',
    suitableAgeGroup = 'All Ages',
    season = 'Any Season',
    paceLevel = 'Flexible',
    riskLevel = 'Low',
    startDate,
    endDate,
    maxCapacity = 0,
    price = 0, // Fallback for missing backend price
    rating = 4.8, // Fallback for missing backend rating
    reviews = 12, // Fallback for missing backend reviews
    image = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800' // Placeholder
  } = trip;

  // Seats Left calculation (assuming 80% full for fallback)
  const isLimited = maxCapacity > 0 && maxCapacity < 5;
  const isAlmostFull = maxCapacity >= 5 && maxCapacity < 10;

  // Format Date for better readability (e.g., 2026-03-12 -> Mar 12, 2026)
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Flexible Dates';
    try {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      return new Date(dateStr).toLocaleDateString(undefined, options);
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="group bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full font-outfit">
      
      {/* Image Container */}
      <div className="relative h-52 overflow-hidden">
        <img 
          src={image} 
          alt={tripTitle} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5">
          <span className="bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[8px] font-black text-[#0A66C2] shadow-sm uppercase tracking-widest border border-blue-50">
            {tripType}
          </span>
          <span className="bg-gray-900/80 backdrop-blur-md px-2.5 py-1 rounded-xl text-[8px] font-black text-white shadow-sm uppercase tracking-widest">
            {season}
          </span>
        </div>

        {/* Wishlist Button (Simulated) */}
        <button className="absolute top-4 right-4 w-9 h-9 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all duration-300 shadow-xl">
           <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </button>

        {/* Rating Badge */}
        <div className="absolute bottom-4 right-4 bg-white px-2.5 py-1 rounded-xl shadow-lg flex items-center space-x-1 border border-gray-50 text-[10px] font-black">
           <Star className="w-3 h-3 text-yellow-500 fill-current" />
           <span className="text-gray-900">{rating}</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 flex flex-col flex-grow bg-gradient-to-br from-white to-gray-50/50">
        
        {/* Location & Header */}
        <div className="flex items-center text-[#0A66C2] text-[9px] font-black uppercase tracking-widest mb-2">
            <MapPin className="w-2.5 h-2.5 mr-1" />
            <span>{destination}</span>
        </div>
        
        <h3 className="text-lg font-black text-gray-900 mb-4 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
            {tripTitle}
        </h3>

        {/* Detailed Grid Info */}
        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 border-y border-gray-100 py-4">
            <div className="flex items-center text-gray-500">
                <Users className="w-3.5 h-3.5 mr-2 text-blue-500" />
                <span className="text-[10px] font-semibold">{suitableAgeGroup}</span>
            </div>
            <div className="flex items-center text-gray-500">
                <Clock className="w-3.5 h-3.5 mr-2 text-blue-500" />
                <span className="text-[10px] font-semibold">Pace: {paceLevel}</span>
            </div>
            <div className="flex items-center text-gray-500">
                <ShieldCheck className="w-3.5 h-3.5 mr-2 text-blue-500" />
                <span className="text-[10px] font-semibold">Risk: {riskLevel}</span>
            </div>
            <div className="flex items-center text-gray-500">
                <Calendar className="w-3.5 h-3.5 mr-2 text-blue-500" />
                <span className="text-[10px] font-semibold">{formatDate(startDate)}</span>
            </div>
        </div>

        {/* Footer Area */}
        <div className="mt-auto flex flex-col gap-5">
            <div className="flex items-center justify-between">
                <div className="flex flex-col">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Price Starts at</p>
                    <div className="flex items-baseline gap-1">
                        <p className="text-xl font-black text-[#0A66C2]">
                          ₹{price > 0 ? price.toLocaleString() : '12,999'}
                        </p>
                        <span className="text-[9px] text-gray-400 font-medium">/person</span>
                    </div>
                </div>
                
                {isLimited && (
                    <div className="flex items-center bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-100 animate-pulse text-[8px] font-black">
                        <AlertCircle className="w-2.5 h-2.5 mr-1" />
                        <span className="uppercase tracking-widest">Limited</span>
                    </div>
                )}
            </div>

            <button 
                onClick={() => navigate(`/trip/${tripId}`)}
                className="w-full bg-[#1b2f4c] hover:bg-[#0A66C2] text-white py-2.5 rounded-xl flex items-center justify-center font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl hover:shadow-blue-200/50 active:scale-95 group/btn"
            >
                View Details
                <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover/btn:translate-x-1.5 transition-transform" />
            </button>
        </div>

      </div>
    </div>
  );
};

export default TripCard;
