import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, Diamond, Shield, Heart, Star, ArrowRight } from 'lucide-react';

const InternationalTripCard = ({ trip, currency = 'USD' }) => {
  const navigate = useNavigate();
  
  const displayPrice = currency === 'EUR' 
    ? (trip.priceUSD * 0.92).toLocaleString('en-EU', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }) 
    : trip.priceUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <div className="group bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full font-outfit">
      
      {/* Image Container */}
      <div className="relative h-72 overflow-hidden">
        <img 
          src={trip.image} 
          alt={trip.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Abstract Overlay (matches screenshot style) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

        {/* Badges */}
        <div className="absolute top-6 left-6 flex flex-col gap-2">
          {trip.badge1 && (
            <span className="bg-[#1b2f4c] text-white text-[9px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase shadow-lg">
              {trip.badge1}
            </span>
          )}
          {trip.badge2 && (
            <span className="bg-red-500 text-white text-[9px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase shadow-lg animate-pulse">
              {trip.badge2}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button className="absolute top-6 right-6 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all duration-300 shadow-xl">
          <Heart className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-8 flex flex-col flex-grow">
        
        {/* Rating & Location */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-[#0A66C2] text-[10px] font-black uppercase tracking-widest">
            <MapPin className="w-3 h-3 mr-1.5" />
            <span>{trip.location}, {trip.country}</span>
          </div>
          <div className="flex items-center bg-yellow-500/10 px-2 py-1 rounded-lg">
            <Star className="w-3 h-3 text-yellow-600 fill-current mr-1" />
            <span className="text-[10px] font-black text-yellow-700">{trip.rating}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-black text-gray-900 mb-6 leading-tight group-hover:text-[#0A66C2] transition-colors line-clamp-2">
          {trip.title}
        </h3>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-y-4 gap-x-2 mb-8 border-t border-gray-50 pt-6">
          <div className="flex items-center text-gray-500">
            <Calendar className="w-4 h-4 mr-3 text-gray-400" />
            <span className="text-sm font-medium">{trip.days} Days</span>
          </div>
          <div className="flex items-center text-gray-500">
            <Users className="w-4 h-4 mr-3 text-gray-400" />
            <span className="text-sm font-medium">Max {trip.maxPeople}</span>
          </div>
          <div className="flex items-center text-gray-500">
            <Diamond className="w-4 h-4 mr-3 text-gray-400" />
            <span className="text-sm font-medium">{trip.type}</span>
          </div>
          <div className="flex items-center text-gray-500">
            <Shield className="w-4 h-4 mr-3 text-gray-400" />
            <span className="text-sm font-medium">{trip.visa}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-6 flex items-center justify-between border-t border-gray-50">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Starting from</p>
            <p className="text-2xl font-black text-[#0A66C2]">
              {displayPrice.split('.')[0]}
              <span className="text-xs font-light text-gray-400 ml-1">/person</span>
            </p>
          </div>
          <button 
            onClick={() => navigate(`/trip/${trip.id}`)}
            className="w-12 h-12 bg-[#0A66C2] hover:bg-[#1b2f4c] text-white rounded-2xl flex items-center justify-center transition-all shadow-lg hover:shadow-blue-200 active:scale-90"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>

      </div>
    </div>
  );
};

// Internal Helper for MapPin (not imported to keep clean)
const MapPin = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

export default InternationalTripCard;
