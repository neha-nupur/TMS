import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Gauge, ShieldAlert, Calendar, Users, ArrowRight, AlertTriangle } from 'lucide-react';

const DomesticTripCard = ({ trip }) => {
  const navigate = useNavigate();
  
  const isLowSeats = trip.availableSeats < 5;

  return (
    <div className="group bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full font-outfit">
      
      {/* Image Container */}
      <div className="relative h-64 overflow-hidden">
        <img 
          src={trip.image} 
          alt={trip.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Badges */}
        <div className="absolute top-6 left-6 flex flex-col gap-2">
          {trip.badges.map((badge, idx) => (
            <span 
              key={idx}
              className={`text-[9px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase shadow-lg ${
                badge === 'TRENDING' ? 'bg-[#1b2f4c] text-white' : 
                badge === 'BEST FOR FAMILY' ? 'bg-emerald-600 text-white' :
                'bg-yellow-500 text-gray-900'
              }`}
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Wishlist Button */}
        <button className="absolute top-6 right-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all duration-300 shadow-xl">
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </button>
      </div>

      {/* Content */}
      <div className="p-8 flex flex-col flex-grow">
        
        {/* Ratings & Title Header */}
        <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-black text-gray-900 leading-tight group-hover:text-[#0A66C2] transition-colors line-clamp-2 pr-4">
                {trip.title}
            </h3>
            <div className="flex items-center bg-yellow-500/10 px-2 py-1 rounded-lg shrink-0">
                <Star className="w-3 h-3 text-yellow-600 fill-current mr-1" />
                <span className="text-[10px] font-black text-yellow-700">{trip.rating}</span>
            </div>
        </div>

        {/* Location */}
        <div className="flex items-center text-gray-400 text-[11px] font-bold uppercase tracking-widest mb-6">
            <MapPin className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
            <span>{trip.location}, {trip.state}</span>
        </div>

        {/* Category Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
            <span className="bg-blue-50 text-[#0A66C2] text-[9px] font-black px-3 py-1 rounded-md tracking-wider uppercase">
                {trip.category}
            </span>
            <span className="bg-gray-50 text-gray-400 text-[9px] font-black px-3 py-1 rounded-md tracking-wider uppercase border border-gray-100">
                {trip.ageGroup}
            </span>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-2 gap-y-5 border-t border-gray-50 pt-6 mb-8">
            <div className="flex items-center text-gray-500 text-xs">
                <Gauge className="w-4 h-4 mr-3 text-gray-400" />
                <span className="font-medium">{trip.pace}</span>
            </div>
            <div className="flex items-center text-gray-500 text-xs text-right justify-end">
                <ShieldAlert className="w-4 h-4 mr-3 text-gray-400" />
                <span className="font-medium">{trip.risk}</span>
            </div>
            <div className="flex items-center text-gray-500 text-xs">
                <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                <span className="font-medium">{trip.startDate} - {trip.endDate}</span>
            </div>
            <div className="flex items-center text-xs justify-end">
                {isLowSeats ? (
                    <div className="flex items-center text-red-500 font-black animate-pulse">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        <span>{trip.availableSeats} Seats Left!</span>
                    </div>
                ) : (
                    <div className="flex items-center text-gray-500 font-medium">
                        <Users className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{trip.availableSeats} Seats</span>
                    </div>
                )}
            </div>
        </div>

        {/* Price & Action */}
        <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
            <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Starting from</p>
                <p className="text-2xl font-black text-gray-900">
                    ₹{trip.priceINR.toLocaleString('en-IN')}
                </p>
            </div>
            <button 
                onClick={() => navigate(`/trip/${trip.id}`)}
                className="bg-[#0A66C2] hover:bg-[#1b2f4c] text-white px-6 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg hover:shadow-blue-200 active:scale-95 flex items-center"
            >
                View Details
                <ArrowRight className="w-4 h-4 ml-2" />
            </button>
        </div>

      </div>
    </div>
  );
};

export default DomesticTripCard;
