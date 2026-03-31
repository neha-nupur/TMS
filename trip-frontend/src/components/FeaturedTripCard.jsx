import React, { useState } from 'react';
import { Star, MapPin, Users, Heart, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FeaturedTripCard = ({ trip }) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);

  // Destructure with robust default values for data resilience
  const {
    tripId,
    tripTitle = 'Featured Journey',
    destination = 'Global Destination',
    tripType = 'Luxury',
    suitableAgeGroup = 'All Ages',
    season = 'Seasonal',
    paceLevel = 'Flexible',
    riskLevel = 'Low',
    startDate = 'TBA',
    endDate = 'TBA',
    maxCapacity = 0,
    price = 0,
    rating = 4.9,
    reviews = 24,
    image = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1200',
    isRecommended = true,
    discount
  } = trip || {};

  const isLimited = maxCapacity > 0 && maxCapacity < 5;

  return (
    <div className="relative group lg:col-span-2 bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 flex flex-col md:flex-row border border-gray-100 transform hover:-translate-y-1 h-full">
      {/* Image Container */}
      <div className="md:w-[45%] h-72 md:h-auto overflow-hidden relative">
        <img 
          src={image} 
          alt={tripTitle} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
        />
        
        {/* Badges Overlay */}
        <div className="absolute top-5 left-5 flex flex-col gap-2">
          {isRecommended && (
            <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black text-[#0A66C2] shadow-sm uppercase tracking-widest border border-blue-50">
              Top Experience
            </span>
          )}
          <span className="bg-amber-600/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white shadow-sm uppercase tracking-wider">
            {season}
          </span>
        </div>

        {/* Wishlist Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
          className={`absolute top-5 right-5 w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${isLiked ? 'bg-red-500 text-white' : 'bg-white/30 text-white hover:bg-white hover:text-red-500'}`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        {/* Discount Tag */}
        {discount && (
          <div className="absolute bottom-5 left-5 bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs font-black shadow-lg animate-pulse">
            {discount}
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="md:w-[55%] p-6 md:p-8 flex flex-col justify-between bg-gradient-to-br from-white to-gray-50/30">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="px-2 py-0.5 rounded-lg bg-yellow-500/10 text-yellow-600 text-[9px] font-black uppercase tracking-widest border border-yellow-500/20">
              {tripType}
            </span>
            <div className="flex items-center text-amber-500 font-bold text-[10px] bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
              <Star className="w-2.5 h-2.5 mr-1 fill-current" /> {rating} <span className="text-gray-400 font-medium ml-1">({reviews})</span>
            </div>
          </div>

          <h3 className="text-2xl md:text-3xl font-black text-gray-900 mb-3 leading-tight group-hover:text-blue-600 transition-colors">
            {tripTitle}
          </h3>

          {/* Meta Info Grid */}
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 mt-4">
            <div className="flex items-center text-gray-500 hover:text-gray-900 transition-colors">
              <MapPin className="w-3.5 h-3.5 mr-2 text-[#0A66C2] transition-colors" />
              <span className="text-xs font-semibold">{destination}</span>
            </div>
            <div className="flex items-center text-gray-500 hover:text-gray-900 transition-colors">
              <Users className="w-3.5 h-3.5 mr-2 text-[#0A66C2] transition-colors" />
              <span className="text-xs font-semibold">{suitableAgeGroup}</span>
            </div>
            <div className="flex items-center text-gray-500 hover:text-gray-900 transition-colors">
              <Clock className="w-3.5 h-3.5 mr-2 text-[#0A66C2] transition-colors" />
              <span className="text-xs font-semibold">Pace: {paceLevel}</span>
            </div>
            <div className="flex items-center text-gray-500 hover:text-gray-900 transition-colors">
              <TrendingUp className="w-3.5 h-3.5 mr-2 text-[#0A66C2] transition-colors" />
              <span className="text-xs font-semibold">Risk: {riskLevel}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-t border-gray-100 pt-6 gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.2em]">{`Next: ${startDate}`}</p>
            <div className="flex items-baseline gap-1">
               <p className="text-[10px] text-gray-500 font-medium lowercase">from</p>
               <p className="text-2xl font-black text-[#0A66C2] tracking-tighter">₹{(price || 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-end gap-2.5">
             {isLimited && (
                <div className="flex items-center bg-red-50 text-red-600 px-2 py-0.5 rounded-full border border-red-100 text-[8px] font-black uppercase tracking-widest">
                    <AlertTriangle className="w-2.5 h-2.5 mr-1" />
                    <span>Limited</span>
                </div>
             )}
             <button 
               onClick={() => navigate(`/trip/${tripId}`)}
               className="bg-[#004182] hover:bg-[#0A66C2] text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg hover:shadow-blue-200/50 w-full sm:w-auto"
             >
                View Details
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturedTripCard;
