import React from 'react';
import { MapPin, ArrowRight, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SmallTripCard = ({ trip }) => {
  const navigate = useNavigate();
  // Destructure with default values for data resilience
  const { 
    tripId, 
    tripTitle = 'Exclusive Trip', 
    destination = 'Global Destination', 
    tripType = 'Signature', 
    season = 'Seasonal', 
    startDate = 'TBA', 
    endDate = 'TBA', 
    price = 0, 
    image = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=800',
    rating = 4.7,
    reviews = 18
  } = trip || {};

  return (
    <div 
      onClick={() => navigate(`/trip/${tripId}`)}
      className="group bg-white p-4 rounded-3xl border border-gray-100 flex flex-col sm:flex-row items-center shadow-sm hover:shadow-xl transition-all duration-500 cursor-pointer h-full relative overflow-hidden"
    >
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

      {/* Image Part */}
      <div className="w-full sm:w-32 h-40 sm:h-32 rounded-2xl overflow-hidden flex-shrink-0 relative mb-4 sm:mb-0 sm:mr-6 shadow-md shadow-gray-200">
        <img 
          src={image} 
          alt={tripTitle} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-lg text-[8px] font-black text-blue-600 shadow-sm uppercase tracking-widest border border-blue-100/50">
          {tripType}
        </div>
      </div>

      {/* Details Part */}
      <div className="flex-1 w-full flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center text-amber-500 font-bold text-[10px]">
              <Star className="w-2.5 h-2.5 mr-1 fill-current" /> {rating}
            </div>
            <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
              {season}
            </span>
          </div>
          
          <h4 className="font-black text-gray-900 text-lg leading-tight mb-2 group-hover:text-blue-600 transition-colors">
            {tripTitle}
          </h4>
          
          <div className="flex items-center text-gray-400 text-[11px] mb-4">
            <MapPin className="w-3 h-3 mr-1 text-blue-500" />
            <span className="font-semibold line-clamp-1">{destination}</span>
          </div>
        </div>

        <div className="flex justify-between items-center border-t border-gray-50 pt-3">
          <div className="flex flex-col">
            <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest uppercase mb-0.5">{`${startDate} - ${endDate}`}</span>
            <div className="flex items-baseline gap-1">
              <span className="text-[10px] text-gray-400 lowercase font-medium">from</span>
              <p className="text-xl font-black text-blue-600">₹{price.toLocaleString()}</p>
            </div>
          </div>
          <button className="w-10 h-10 rounded-full bg-gray-50 text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center shadow-sm">
            <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SmallTripCard;
