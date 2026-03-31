import React, { useState, useEffect } from 'react';
import { ChevronRight, LayoutGrid, Compass, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FeaturedTripCard from './FeaturedTripCard';
import SmallTripCard from './SmallTripCard';
import { fetchTrips } from '../services/api';

const FeaturedTripsSection = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getTrips = async () => {
      try {
        setLoading(true);
        const data = await fetchTrips();
        setTrips(data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch trips:', err);
        setError('Could not load trips. Please check if your backend is running.');
      } finally {
        setLoading(false);
      }
    };

    getTrips();
  }, []);

  return (
    <section className="py-24 bg-gray-50/50 relative overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 right-[-10%] w-[40rem] h-[40rem] bg-blue-100/30 rounded-full blur-[8rem] pointer-events-none opacity-50 z-0"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[30rem] h-[30rem] bg-amber-100/30 rounded-full blur-[8rem] pointer-events-none opacity-50 z-0"></div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center space-x-2 bg-yellow-500/10 px-4 py-1.5 rounded-full mb-4 border border-yellow-500/20 shadow-sm">
                <Compass className="w-3.5 h-3.5 text-yellow-600" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-600">Top Rated Experiences</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                Featured <span className="text-[#0A66C2]">Trips</span>
            </h2>
            <p className="text-lg text-gray-500 font-light leading-relaxed">
                Hand-picked premium experiences for our most discerning travelers. From the snow-capped peaks of Manali to the tranquil houseboats of Kerala.
            </p>
          </div>
          
          <button 
            onClick={() => navigate('/trips')}
            className="group flex items-center bg-white text-gray-400 hover:text-[#0A66C2] px-8 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-sm hover:shadow-md border border-gray-100 hover:border-blue-200"
          >
            Explore All Trips 
            <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Dynamic Grid */}
        {error ? (
          <div className="py-20 text-center bg-white rounded-[3rem] border border-dashed border-red-100 shadow-inner">
            <ShieldCheck className="w-16 h-16 text-red-100 mx-auto mb-6" />
            <h3 className="text-xl font-black text-gray-500 uppercase tracking-widest mb-4">{error}</h3>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#0A66C2] text-white px-8 py-3 rounded-xl shadow-lg transition-all font-bold hover:bg-[#004182]"
            >
              Retry Connection
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-[600px] bg-white rounded-3xl animate-pulse flex items-center justify-center border border-gray-100">
               <ShieldCheck className="w-12 h-12 text-gray-100 animate-bounce" />
            </div>
            <div className="space-y-6 flex flex-col">
              {[1, 2].map(i => (
                <div key={i} className="h-[287px] bg-white rounded-3xl animate-pulse border border-gray-100"></div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Featured Card (First item) */}
            {trips.length > 0 ? (
              <>
                <FeaturedTripCard trip={trips[0]} />
                <div className="space-y-6 flex flex-col">
                  {trips.slice(1, 4).map(trip => (
                    <SmallTripCard key={trip.tripId} trip={trip} />
                  ))}
                </div>
              </>
            ) : (
              <div className="col-span-full py-20 text-center text-gray-400 font-bold uppercase tracking-widest bg-white rounded-3xl border border-dashed border-gray-200">
                No featured trips found on the server.
              </div>
            )}
          </div>
        )}

        {/* Category Trust Badges */}
        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-gray-100">
           {[
             { label: 'Safe & Secure', icon: '🛡️', text: 'Verified Operators' },
             { label: 'Best Price', icon: '💰', text: 'Lowest Price Guarantee' },
             { label: 'Free Cancellation', icon: '🔄', text: 'No Hidden Fees' },
             { label: '24/7 Support', icon: '💬', text: 'Dedicated Concierge' }
           ].map(badge => (
             <div key={badge.label} className="flex flex-col items-center text-center group">
                <span className="text-3xl mb-3 transition-transform group-hover:scale-125 duration-500">{badge.icon}</span>
                <p className="text-xs font-black text-gray-900 uppercase tracking-widest">{badge.label}</p>
                <p className="text-[10px] text-gray-400 font-medium">{badge.text}</p>
             </div>
           ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedTripsSection;
