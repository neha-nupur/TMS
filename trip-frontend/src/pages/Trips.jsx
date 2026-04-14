import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchTrips, createBooking } from '../services/api';
import { useNavigate } from 'react-router-dom';
import TripCard from '../components/TripCard';
import { Search, SlidersHorizontal, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

import Footer from '../components/Footer';

const Trips = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('destination') || '';

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState(initialSearch);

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

  const handleSelectTrip = async (trip) => {
    const userData = localStorage.getItem('loggedInUser');
    if (!userData) {
      setError('Please log in to book a trip.');
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    try {
      const user = JSON.parse(userData);
      const bookingData = {
        user: { userId: user.userId },
        trip: { tripId: trip.tripId },
        bookingDate: new Date().toISOString().split('T')[0],
        bookingStatus: "PENDING"
      };

      const response = await createBooking(bookingData);
      if (response && response.bookingId) {
        localStorage.setItem('pendingBookingId', response.bookingId);
        navigate(`/customize-trip/${trip.tripId}`);
      }
    } catch (err) {
      console.error('Booking failed:', err);
      setError('Failed to create booking. Please try again.');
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
    <div className="min-h-screen bg-gray-50 pt-24 pb-20 px-6 md:px-12 font-outfit relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-blue-100/30 rounded-full blur-[6rem] pointer-events-none opacity-50 z-0"></div>
      <div className="absolute bottom-0 left-[-5%] w-[25rem] h-[25rem] bg-indigo-100/20 rounded-full blur-[6rem] pointer-events-none opacity-50 z-0"></div>

      <div className="max-w-[1400px] mx-auto relative z-10 px-4 md:px-8">
        
        {/* Main Content Layout */}
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Left Sidebar - Filters */}
          <aside className="w-full lg:w-64 shrink-0 font-inter">
            <h2 className="text-[9px] font-black uppercase tracking-widest text-gray-500 mb-8">Refine Experience</h2>
            
            <div className="space-y-8">
                {/* Trip Type Filter */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Trip Type</h3>
                    <select 
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs font-semibold text-gray-700 outline-none focus:border-[#0A66C2] focus:ring-1 focus:ring-[#0A66C2] shadow-sm appearance-none cursor-pointer"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    >
                        <option value="">All Experiences</option>
                        <option value="adventure">Adventure</option>
                        <option value="trekking">Trekking</option>
                        <option value="nature">Nature</option>
                        <option value="college">College</option>
                        <option value="family">Family</option>
                    </select>
                </div>

                {/* Season Filter */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Season</h3>
                    <div className="flex flex-wrap gap-2">
                        {['Summer', 'Winter', 'Monsoon', 'Spring'].map(s => (
                            <button key={s} className="bg-gray-100 hover:bg-[#0A66C2] hover:text-white text-gray-600 px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-full transition-colors">
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search Bar (Repurposed as keyword search) */}
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3">Destination</h3>
                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                        <input 
                            type="text" 
                            placeholder="Find destination..." 
                            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 outline-none focus:border-[#0A66C2] shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Reset Filters */}
                <div className="pt-4 border-t border-gray-100">
                    <button 
                        onClick={() => setSearchTerm('')}
                        className="w-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-900 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors shadow-sm"
                    >
                        Reset Filters
                    </button>
                </div>
            </div>
          </aside>

          {/* Right Side - Trips Grid */}
          <div className="flex-1">
            <div className="mb-10">
                <div className="inline-flex items-center space-x-2 bg-red-50 px-3 py-1 rounded-md mb-4 border border-red-100">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-red-600">Curated Collections</span>
                </div>
                <h1 className="text-4xl md:text-[3rem] font-black text-gray-900 mb-4 tracking-tighter leading-tight">
                Exclusive Journeys in<br/><span className="text-[#0A66C2] italic">India.</span>
                </h1>
                <p className="text-gray-500 font-medium leading-relaxed max-w-xl">
                We've distilled thousands of destinations into a handful of masterpieces. Each trip is a personal invitation to witness the extraordinary.
                </p>
            </div>

            {/* Grid */}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredTrips.map((trip) => (
                <TripCard key={trip.tripId} trip={trip} onSelect={handleSelectTrip} />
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

      </div>
      <Footer />
    </div>
  );
};

export default Trips;
