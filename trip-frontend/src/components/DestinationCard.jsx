import React, { useState } from 'react';
import { Star, MapPin, Wind, Users, Heart, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DestinationCard = ({ destination }) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const { 
    destinationId, 
    destinationName, 
    state, 
    country, 
    climate, 
    bestSeason, 
    crowdLevel, 
    image, 
    rating, 
    reviews, 
    isRecommended,
    priceRange 
  } = destination;

  // Crowd Level Color/Style Mapping
  const getCrowdStyles = (level) => {
    switch(level.toLowerCase()) {
      case 'low': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'moderate': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'high': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'peak': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div 
      onClick={() => navigate(`/destination/${destinationId}`)}
      className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-blue-200/20 transition-all duration-700 cursor-pointer flex flex-col h-full transform hover:-translate-y-2"
    >
      {/* Image Container */}
      <div className="relative h-56 overflow-hidden">
        {/* Recommended Badge */}
        {isRecommended && (
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-xl text-[9px] font-black text-[#0A66C2] z-10 flex items-center shadow-sm uppercase tracking-widest border border-blue-50">
             🌟 Top Rated
          </div>
        )}
        
        {/* Wishlist Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); setIsLiked(!isLiked); }}
          className={`absolute top-4 right-4 w-9 h-9 backdrop-blur-md rounded-xl flex items-center justify-center transition-all duration-300 z-10 border shadow-sm ${isLiked ? 'bg-red-500 border-red-400 text-white' : 'bg-white/40 border-white/20 text-white hover:bg-white hover:text-red-500'}`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <img 
          src={image} 
          alt={destinationName} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 group-hover:rotate-1" 
        />
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1 bg-gradient-to-b from-white to-gray-50/30">
        <div className="flex justify-between items-start mb-3">
          <div>
              <h3 className="text-xl font-black text-gray-900 leading-tight group-hover:text-[#0A66C2] transition-colors mb-1.5">
                {destinationName}
              </h3>
              <div className="flex items-center text-gray-400 text-[10px] font-semibold">
                <MapPin className="w-3 h-3 mr-1 text-[#0A66C2]" />
                <span>{state}, {country}</span>
              </div>
          </div>
          <div className="flex flex-col items-end">
             <div className="flex items-center bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                <Star className="w-2.5 h-2.5 text-amber-500 mr-1 fill-current" />
                <span className="text-[10px] font-black text-amber-700">{rating}</span>
             </div>
             <span className="text-[8px] text-gray-400 font-bold mt-1 uppercase tracking-tighter">{reviews} reviews</span>
          </div>
        </div>

        {/* Badges Row */}
        <div className="flex flex-wrap gap-1.5 mb-6 mt-1.5">
            <div className="flex items-center bg-yellow-500/10 text-yellow-600 px-2.5 py-0.5 rounded-full border border-yellow-500/20">
                <Wind className="w-3 h-3 mr-1" />
                <span className="text-[9px] font-black uppercase tracking-widest">{climate}</span>
            </div>
            <div className={`flex items-center px-2.5 py-0.5 rounded-full border ${getCrowdStyles(crowdLevel)}`}>
                <Users className="w-2.5 h-2.5 mr-1" />
                <span className="text-[9px] font-black uppercase tracking-widest text-[#1b2f4c]">{crowdLevel}</span>
            </div>
        </div>

        {/* Footer Area */}
        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex flex-col">
                <p className="text-[8px] text-gray-400 font-black uppercase tracking-[0.2em] mb-0.5">Price Estimation</p>
                <p className="text-base font-black text-gray-900 tracking-tight leading-none">{priceRange}</p>
            </div>
            
            <button className="w-10 h-10 rounded-xl bg-gray-900 text-white flex items-center justify-center hover:bg-[#0A66C2] transition-all duration-300 shadow-lg shadow-gray-200 group-hover:shadow-blue-200/30 active:scale-95">
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default DestinationCard;
