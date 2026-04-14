import React, { useState, useEffect } from 'react';
import { RefreshCw, LayoutGrid, Compass, ShieldCheck, ChevronDown, Filter } from 'lucide-react';
import { destinationData } from '../data/destinationData';
import DestinationCard from './DestinationCard';

const SeasonalDestinations = () => {
  const [activeTab, setActiveTab] = useState('Summer');
  const [loading, setLoading] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [sortBy, setSortBy] = useState('Recommended');
  const [filterBy, setFilterBy] = useState('All');

  useEffect(() => {
    setLoading(true);
    // Simulating API fetch: GET /destinations?season=activeTab
    const timer = setTimeout(() => {
      let data = destinationData.filter(d => d.bestSeason === activeTab);
      
      // Apply Quick Filters
      if (filterBy !== 'All') {
        // Mock Category mapping
        if (filterBy === 'Budget') data = data.filter(d => parseInt(d.priceRange.split('₹')[1]) < 5000);
        if (filterBy === 'Luxury') data = data.filter(d => parseInt(d.priceRange.split('₹')[2].replace(',', '')) > 20000);
      }

      // Apply Sorting
      if (sortBy === 'Popular') {
        data.sort((a, b) => b.reviews - a.reviews);
      } else if (sortBy === 'Best Climate') {
        data.sort((a, b) => (a.climate === 'Pleasant' || a.climate === 'Cool' ? -1 : 1));
      } else if (sortBy === 'Recommended') {
        data.sort((a, b) => (b.isRecommended ? 1 : -1));
      }

      setDestinations(data);
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [activeTab, sortBy, filterBy]);

  const tabs = ['Summer', 'Winter', 'Monsoon'];
  const sortOptions = ['Recommended', 'Popular', 'Best Climate'];
  const filterOptions = ['All', 'Budget', 'Adventure', 'Luxury'];

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Premium Decorative Elements */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-blue-50/40 rounded-full blur-[8rem] pointer-events-none -mr-48 -mt-48 z-0"></div>
      <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-emerald-50/40 rounded-full blur-[8rem] pointer-events-none -ml-48 -mb-48 z-0"></div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-yellow-500/10 px-4 py-1.5 rounded-full mb-4 border border-yellow-500/20 shadow-sm">
                <Compass className="w-3.5 h-3.5 text-yellow-600" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-600">Smart Recommendations</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
              Seasonal <span className="text-[#0A66C2]">Gems</span>
            </h2>
            <p className="text-lg text-gray-500 font-light leading-relaxed mb-6">
              Discover India's most breathtaking destinations, intelligently recommended for the current season. From high-altitude cold deserts to tropical beach hubs.
            </p>
            <button 
                onClick={() => window.location.href='/destinations'}
                className="bg-white border border-gray-200 text-[#0A66C2] px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:bg-gray-50 hover:-translate-y-0.5 transition-all w-max"
            >
                View All Destinations
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
               {/* Sort Dropdown */}
               <div className="relative group">
                  <div className="flex items-center space-x-3 bg-gray-50 border border-gray-100 px-5 py-3 rounded-2xl hover:bg-white hover:border-blue-200 transition-all cursor-pointer shadow-sm">
                    <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">Sort:</span>
                    <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-transparent text-sm font-black text-gray-900 outline-none cursor-pointer appearance-none min-w-[140px]"
                    >
                        {sortOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </div>
               </div>
          </div>
        </div>

        {/* Filters & Tabs Row */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8 border-b border-gray-100 pb-10">
            {/* Seasonal Tabs */}
            <div className="flex bg-gray-100/60 p-1.5 rounded-2xl shadow-inner border border-gray-100 backdrop-blur-md">
              {tabs.map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-10 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === tab ? 'bg-[#0A66C2] text-white shadow-xl shadow-blue-200/50 translate-y-[-1px]' : 'text-gray-400 hover:text-gray-900 hover:bg-white/50'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Quick Filter Tags */}
            <div className="flex items-center space-x-3 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                <div className="flex items-center space-x-2 text-gray-400 mr-2">
                    <Filter className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Filters:</span>
                </div>
                {filterOptions.map(opt => (
                    <button 
                        key={opt}
                        onClick={() => setFilterBy(opt)}
                        className={`px-6 py-2.5 rounded-full text-[10px] font-black tracking-widest transition-all border uppercase whitespace-nowrap ${filterBy === opt ? 'bg-gray-900 text-white border-gray-900 shadow-lg shadow-gray-200' : 'bg-white text-gray-500 border-gray-200 hover:border-blue-400 hover:text-blue-600'}`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-[550px] bg-gray-50 rounded-[3rem] animate-pulse relative overflow-hidden flex items-center justify-center">
                   <ShieldCheck className="w-12 h-12 text-gray-100 animate-bounce" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {destinations.length > 0 ? (
                destinations.map(dest => (
                    <DestinationCard key={dest.destinationId} destination={dest} />
                ))
            ) : (
                <div className="col-span-full py-28 text-center bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
                    <RefreshCw className="w-12 h-12 text-gray-200 mx-auto mb-6 animate-spin-slow" />
                    <p className="text-xl font-black text-gray-400 uppercase tracking-widest">No matching escapes found.</p>
                    <button 
                        onClick={() => {setFilterBy('All'); setSortBy('Recommended');}}
                        className="mt-6 bg-white px-8 py-3 rounded-xl shadow-sm text-[#0A66C2] text-[11px] font-black uppercase tracking-widest hover:shadow-md transition-all border border-blue-50"
                    >
                        Clear Filters
                    </button>
                </div>
            )}
          </div>
        )}

        {/* Global Stats Footer */}
        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-12 py-12 border-t border-gray-100">
            {[
                { label: 'Destinations', val: '250+', icon: '🌎' },
                { label: 'Happy Guests', val: '10K+', icon: '😊' },
                { label: 'Tour Guides', val: '500+', icon: '🗺️' },
                { label: 'Avg Rating', val: '4.8/5', icon: '⭐' }
            ].map(stat => (
                <div key={stat.label} className="flex flex-col items-center">
                    <span className="text-3xl mb-3">{stat.icon}</span>
                    <p className="text-3xl font-black text-gray-900 tracking-tighter mb-1">{stat.val}</p>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">{stat.label}</p>
                </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default SeasonalDestinations;
