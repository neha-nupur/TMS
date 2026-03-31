import React, { useState, useEffect } from 'react';
import { fetchTrips } from '../services/api';
import TripCard from '../components/TripCard';
import { Search, SlidersHorizontal, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

const Trips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadTrips = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTrips();
      setTrips(data);
    } catch (err) {
      console.error('Failed to load trips:', err);
      setError('Connection to backend failed. Please ensure your Spring Boot server is running on port 8080.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  // Filter logic (Frontend search for now)
  const filteredTrips = trips.filter(trip => 
    trip.tripTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.destination?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50/50 pt-24 pb-20 px-6 md:px-12 font-outfit relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-blue-100/30 rounded-full blur-[6rem] pointer-events-none opacity-50 z-0"></div>
      <div className="absolute bottom-0 left-[-5%] w-[25rem] h-[25rem] bg-indigo-100/20 rounded-full blur-[6rem] pointer-events-none opacity-50 z-0"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
          <div className="max-w-xl">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
              Our <span className="text-[#0A66C2]">Exclusive</span> Trips
            </h1>
            <p className="text-base text-gray-500 font-light leading-relaxed max-w-lg">
              Explore our hand-picked collection of premium journeys. From high-altitude treks to lazy beach escapes.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                   type="text" 
                   placeholder="Find your adventure..." 
                   className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-gray-100 shadow-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition-all placeholder:text-gray-300 text-xs font-semibold"
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             <button className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:bg-gray-50 transition-colors text-gray-600">
                <SlidersHorizontal className="w-4 h-4" />
             </button>
          </div>
        </div>

        {/* Main Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
             <Loader2 className="w-10 h-10 text-[#0A66C2] animate-spin" />
             <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Syncing Voyages...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-dashed border-red-100 shadow-xl max-w-xl mx-auto px-10 text-center">
             <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
                <AlertCircle className="w-8 h-8 text-red-500" />
             </div>
             <h3 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-tight">System Offline</h3>
             <p className="text-gray-500 mb-8 leading-relaxed font-light text-sm">{error}</p>
             <button 
               onClick={loadTrips}
               className="flex items-center space-x-3 bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg hover:shadow-red-200"
             >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
             </button>
          </div>
        ) : filteredTrips.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTrips.map((trip) => (
              <TripCard key={trip.tripId} trip={trip} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-gray-100 shadow-inner flex flex-col items-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-8">
                <Search className="w-10 h-10 text-gray-200" />
             </div>
             <h3 className="text-xl font-black text-gray-400 uppercase tracking-widest mb-4">No matching journeys found</h3>
             <p className="text-gray-300 mb-10 max-w-xs mx-auto">Try searching for a different destination or checking your filters.</p>
             <button 
               onClick={() => setSearchTerm('')}
               className="bg-gray-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95"
             >
                See All Trips
             </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default Trips;
