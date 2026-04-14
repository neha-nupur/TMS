import React from 'react';
import { Star, MapPin, Calendar, Users, ArrowRight, AlertCircle, Clock, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TripCard = ({ trip, onSelect }) => {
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
    price = 0,
    image,
    rating = 4.8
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
    <div className="group bg-white rounded-[1.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 flex flex-col h-full font-outfit relative">
      
      {/* Image Container */}
      <div className="relative h-[160px] overflow-hidden">
        <img 
          src={image} 
          alt={tripTitle} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'; }}
        />
        
        {/* Gradient Overlay for Top Badges */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/40 to-transparent" />

        {/* Badges Overlay */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="bg-white text-[#0A66C2] px-2 py-0.5 rounded text-[8px] font-black shadow-sm uppercase tracking-widest">
            {tripType}
          </span>
          <span className="bg-amber-700 text-white px-2 py-0.5 rounded text-[8px] font-black shadow-sm uppercase tracking-widest">
            {rating >= 4.7 ? 'Best Seller' : 'Popular'}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex flex-col flex-grow bg-white relative z-10 -mt-4 rounded-t-[1.5rem]">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-black text-gray-900 leading-tight group-hover:text-[#0A66C2] transition-colors pr-3 line-clamp-2">
                {tripTitle}
            </h3>
            <div className="flex flex-col items-end shrink-0 text-right">
                <p className="text-[7px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Starting at</p>
                <p className="text-base font-black text-[#0A66C2]">
                  ₹{(price || 0).toLocaleString()}
                </p>
            </div>
        </div>

        {/* Location */}
        <div className="flex items-center text-gray-500 text-[10px] font-semibold mb-4">
            <MapPin className="w-3 h-3 mr-1 text-gray-400" />
            <span className="line-clamp-1">{destination}</span>
        </div>

        {/* Footer Area / CTA */}
        <div className="mt-auto">
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    if (onSelect) onSelect(trip);
                    else navigate(`/trip/${tripId}`);
                }}
                className="w-full bg-[#0A66C2] hover:bg-[#004182] text-white py-2.5 rounded-lg flex items-center justify-center font-black text-[10px] uppercase tracking-widest transition-all shadow-sm shadow-blue-100 flex-shrink-0 group/btn"
            >
                Explore Now <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </button>
        </div>

      </div>
    </div>
  );
};

export default TripCard;
