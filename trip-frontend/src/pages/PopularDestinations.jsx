import React, { useState, useEffect } from 'react';
import { Filter, ChevronDown, Star, MapPin, Wind, Users, ArrowUpRight, Search, LayoutGrid } from 'lucide-react';
import { destinationData } from '../data/destinationData';
import DestinationCard from '../components/DestinationCard';

const PopularDestinations = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [sortBy, setSortBy] = useState('Most Popular');
  const [climateFilter, setClimateFilter] = useState('All');
  const [crowdFilter, setCrowdFilter] = useState('All');

  // Available Filter Options
  const seasons = ['All', 'Summer', 'Winter', 'Monsoon'];
  const climates = ['All', 'Tropical', 'Cool', 'Dry', 'Cold', 'Temperate', 'Alpine Cool'];
  const crowds = ['All', 'Low', 'Moderate', 'High', 'Peak'];
  const sortOptions = ['Most Popular', 'Highest Rated', 'Price: Low to High', 'Price: High to Low'];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      let filtered = [...destinationData];

      // Season Filter
      if (activeTab !== 'All') {
        filtered = filtered.filter(d => d.bestSeason === activeTab);
      }

      // Climate Filter
      if (climateFilter !== 'All') {
        filtered = filtered.filter(d => d.climate.includes(climateFilter));
      }

      // Crowd Filter
      if (crowdFilter !== 'All') {
        filtered = filtered.filter(d => d.crowdLevel === crowdFilter);
      }

      // Sorting
      if (sortBy === 'Most Popular') {
        filtered.sort((a, b) => b.reviews - a.reviews);
      } else if (sortBy === 'Highest Rated') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (sortBy === 'Price: Low to High') {
        filtered.sort((a, b) => {
            const priceA = parseInt(a.priceRange.split('₹')[1].replace(/,/g, ''));
            const priceB = parseInt(b.priceRange.split('₹')[1].replace(/,/g, ''));
            return priceA - priceB;
        });
      } else if (sortBy === 'Price: High to Low') {
        filtered.sort((a, b) => {
            const priceA = parseInt(a.priceRange.split('₹')[1].replace(/,/g, ''));
            const priceB = parseInt(b.priceRange.split('₹')[1].replace(/,/g, ''));
            return priceB - priceA;
        });
      }

      setDestinations(filtered);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [activeTab, climateFilter, crowdFilter, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-20 font-outfit relative overflow-hidden">
      {/* Decorative Background Elements from Home Theme */}
      <div className="absolute top-0 right-0 w-[50rem] h-[50rem] bg-blue-50 rounded-full blur-[10rem] pointer-events-none -mr-72 -mt-72 z-0 opacity-60"></div>
      <div className="absolute bottom-0 left-0 w-[40rem] h-[40rem] bg-blue-50/30 rounded-full blur-[10rem] pointer-events-none -ml-72 -mb-72 z-0 opacity-60"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Header Section */}
        <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
                Popular <span className="text-[#0A66C2]">Destinations</span>
            </h1>
            <p className="text-lg text-gray-500 font-light max-w-2xl leading-relaxed">
                Explore the most visited and highly rated travel gems from around the globe, handpicked for your next adventure.
            </p>
        </div>

        {/* Filter Bar - Premium Glassmorphism Design */}
        <div className="bg-white/80 backdrop-blur-2xl border border-white/40 shadow-2xl shadow-[#1b2f4c]/5 rounded-[2.5rem] p-4 mb-12 sticky top-24 z-30 transition-all duration-500">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                
                {/* Season Tabs */}
                <div className="flex bg-gray-100/80 p-1 rounded-2xl w-full lg:w-auto overflow-x-auto scrollbar-hide">
                    {seasons.map(s => (
                        <button
                            key={s}
                            onClick={() => setActiveTab(s)}
                            className={`px-8 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 whitespace-nowrap ${activeTab === s ? 'bg-white text-[#0A66C2] shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-white/50'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>

                {/* Dropdowns & Sort */}
                <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 w-full lg:w-auto">
                    
                    {/* Climate Filter */}
                    <div className="relative group min-w-[140px]">
                        <div className="flex items-center justify-between bg-white border border-gray-100 px-4 py-2.5 rounded-xl hover:border-blue-200 transition-all cursor-pointer shadow-sm">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">Climate</span>
                            <select 
                                value={climateFilter}
                                onChange={(e) => setClimateFilter(e.target.value)}
                                className="bg-transparent text-[12px] font-bold text-gray-900 outline-none cursor-pointer appearance-none pr-6"
                            >
                                {climates.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 pointer-events-none group-hover:text-blue-500 transition-colors" />
                        </div>
                    </div>

                    {/* Crowd Level Filter */}
                    <div className="relative group min-w-[150px]">
                        <div className="flex items-center justify-between bg-white border border-gray-100 px-4 py-2.5 rounded-xl hover:border-blue-200 transition-all cursor-pointer shadow-sm">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">Crowd</span>
                            <select 
                                value={crowdFilter}
                                onChange={(e) => setCrowdFilter(e.target.value)}
                                className="bg-transparent text-[12px] font-bold text-gray-900 outline-none cursor-pointer appearance-none pr-6"
                            >
                                {crowds.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 pointer-events-none group-hover:text-blue-500 transition-colors" />
                        </div>
                    </div>

                    <div className="h-8 w-px bg-gray-200 mx-2 hidden lg:block"></div>

                    {/* Sort By */}
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest hidden sm:inline">Sort By:</span>
                        <select 
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="bg-white border border-gray-100 px-4 py-2.5 rounded-xl text-[12px] font-bold text-gray-900 outline-none shadow-sm hover:border-blue-200 transition-all cursor-pointer"
                        >
                            {sortOptions.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
            </div>
        </div>

        {/* Results Grid */}
        {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="h-96 bg-gray-100 rounded-[2.5rem] animate-pulse"></div>
                ))}
            </div>
        ) : (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {destinations.length > 0 ? (
                        destinations.map(dest => (
                            <DestinationCard key={dest.destinationId} destination={dest} />
                        ))
                    ) : (
                        <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border border-dashed border-gray-200">
                            <Wind className="w-16 h-16 text-gray-200 mx-auto mb-6 animate-pulse" />
                            <h3 className="text-2xl font-black text-gray-400 uppercase tracking-widest mb-2">No Escapes Found</h3>
                            <p className="text-gray-400">Try adjusting your filters to find more adventures.</p>
                            <button 
                                onClick={() => {setActiveTab('All'); setClimateFilter('All'); setCrowdFilter('All');}}
                                className="mt-8 bg-[#0A66C2] text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-blue-200 transition-all active:scale-95"
                            >
                                Reset All Filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Load More Button */}
                {destinations.length > 0 && (
                    <div className="mt-20 flex justify-center">
                        <button className="bg-white border border-gray-200 text-gray-900 px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-3 active:scale-95">
                            View All {destinationData.length} Destinations
                            <LayoutGrid className="w-4 h-4 text-[#0A66C2]" />
                        </button>
                    </div>
                )}
            </>
        )}

      </div>
    </div>
  );
};

export default PopularDestinations;
