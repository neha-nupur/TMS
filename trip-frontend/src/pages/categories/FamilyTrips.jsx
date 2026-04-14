import React, { useState, useEffect } from 'react';
import { fetchTrips } from '../../services/api';
import TripCard from '../../components/TripCard';
import { Search, Loader2, AlertCircle, RefreshCw, Heart, ShieldCheck, Sun } from 'lucide-react';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=1920&auto=format&fit=crop';

const FamilyTrips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadTrips = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTrips();
      // Filter logic
      const familyOriented = data.filter(trip =>
        trip.tripType?.toLowerCase() === 'family' ||
        trip.tripTitle?.toLowerCase().includes('family') ||
        trip.suitableAgeGroup?.toLowerCase().includes('all') ||
        trip.suitableAgeGroup?.toLowerCase().includes('family') ||
        trip.paceLevel?.toLowerCase().includes('slow') ||
        trip.riskLevel?.toLowerCase().includes('low')
      );
      setTrips(familyOriented.length > 0 ? familyOriented : data); 
    } catch (err) {
      console.error('Failed to load trips:', err);
      setError('Connection to backend failed. Please ensure your server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const filteredTrips = trips.filter(trip => 
    trip.tripTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.destination?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20 font-outfit">
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-32 px-6 lg:px-12 bg-gray-900 border-b-8 border-sky-500">
        <div className="absolute inset-0 overflow-hidden">
          <img 
            src={HERO_IMAGE} 
            alt="Family Trips" 
            className="w-full h-full object-cover object-center opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto flex flex-col items-center justify-center text-center">
          <span className="inline-flex items-center py-1.5 px-3 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-black tracking-widest uppercase mb-6 backdrop-blur-md">
            <Heart className="w-3.5 h-3.5 mr-1.5" /> Generational Memories
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tight max-w-4xl">
            Vacations for the <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-200">Whole Family</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl font-medium leading-relaxed">
            Relaxing, secure, and joy-filled vacation plans. Perfect balancing acts of fun activities for the kids and relaxation for the adults.
          </p>
        </div>
      </section>

      {/* Highlights Bar */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 -mt-10 relative z-20 mb-16">
        <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 flex flex-col md:flex-row justify-between items-center gap-6 border border-gray-100">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-sky-50 rounded-full flex items-center justify-center">
                 <ShieldCheck className="w-6 h-6 text-sky-600" />
              </div>
              <div>
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Safety Focus</p>
                 <p className="text-lg font-black text-gray-900">Child-Friendly</p>
              </div>
           </div>
           <div className="hidden md:block w-px h-12 bg-gray-100"></div>
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
                 <Sun className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Pace</p>
                 <p className="text-lg font-black text-gray-900">Relaxed Leisure</p>
              </div>
           </div>
           
           <div className="w-full md:w-auto flex-1 max-w-sm ml-auto">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                   type="text" 
                   placeholder="Search packages..." 
                   className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none transition-all text-sm font-semibold"
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="mb-8">
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">Family Packages</h2>
           <p className="text-sm font-medium text-gray-500 mt-1">Discover stress-free multi-generational travel</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
             <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
             <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Loading Packages...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-red-100 text-center">
             <AlertCircle className="w-10 h-10 text-red-500 mb-4" />
             <p className="text-gray-500 mb-6 font-medium">{error}</p>
             <button onClick={loadTrips} className="bg-red-50 text-red-600 px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-red-100 transition">
                <RefreshCw className="w-4 h-4" /> Retry
             </button>
          </div>
        ) : filteredTrips.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTrips.map((trip) => (
              <TripCard key={trip.tripId} trip={trip} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-3xl border border-gray-100 flex flex-col items-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <Search className="w-8 h-8 text-gray-300" />
             </div>
             <h3 className="text-xl font-black text-gray-800 mb-2">No packages found</h3>
             <button onClick={() => setSearchTerm('')} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-black transition-colors">
                Clear Search
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FamilyTrips;
