import React, { useState, useEffect } from 'react';
import { Filter, ChevronDown, Globe, DollarSign, Euro, LayoutGrid, RotateCcw, Compass, MapPin, Search } from 'lucide-react';
import { internationalData } from '../data/internationalData';
import InternationalTripCard from '../components/InternationalTripCard';

const InternationalTrips = () => {
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState([]);
  const [currency, setCurrency] = useState('USD');
  const [activeType, setActiveType] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [budgetFilter, setBudgetFilter] = useState('All');
  const [durationFilter, setDurationFilter] = useState('All');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Recommended');

  // Filter Options
  const countries = ['All', 'Japan', 'Italy', 'Greece', 'Vietnam', 'Switzerland', 'Indonesia'];
  const budgets = ['All', 'Under $2000', '$2000 - $4000', 'Above $4000'];
  const durations = ['All', 'Under 10 Days', '10 - 14 Days', 'Above 14 Days'];
  const seasons = ['All', 'Spring', 'Summer', 'Monsoon', 'Winter'];
  const sortOptions = ['Recommended', 'Price: Low to High', 'Price: High to Low', 'Top Rated'];

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    
    const timer = setTimeout(() => {
      let filtered = [...internationalData];

      // Type Filter
      if (activeType !== 'All') filtered = filtered.filter(t => t.type === activeType);
      
      // Country Filter
      if (countryFilter !== 'All') filtered = filtered.filter(t => t.country === countryFilter);

      // Season Filter
      if (seasonFilter !== 'All') filtered = filtered.filter(t => t.season === seasonFilter);

      // Budget Filter
      if (budgetFilter !== 'All') {
        if (budgetFilter === 'Under $2000') filtered = filtered.filter(t => t.priceUSD < 2000);
        if (budgetFilter === '$2000 - $4000') filtered = filtered.filter(t => t.priceUSD >= 2000 && t.priceUSD <= 4000);
        if (budgetFilter === 'Above $4000') filtered = filtered.filter(t => t.priceUSD > 4000);
      }

      // Duration Filter
      if (durationFilter !== 'All') {
        if (durationFilter === 'Under 10 Days') filtered = filtered.filter(t => t.days < 10);
        if (durationFilter === '10 - 14 Days') filtered = filtered.filter(t => t.days >= 10 && t.days <= 14);
        if (durationFilter === 'Above 14 Days') filtered = filtered.filter(t => t.days > 14);
      }

      // Sorting
      if (sortBy === 'Price: Low to High') filtered.sort((a, b) => a.priceUSD - b.priceUSD);
      if (sortBy === 'Price: High to Low') filtered.sort((a, b) => b.priceUSD - a.priceUSD);
      if (sortBy === 'Top Rated') filtered.sort((a, b) => b.rating - a.rating);
      if (sortBy === 'Recommended') filtered.sort((a, b) => (b.rating > 4.8 ? 1 : -1));

      setTrips(filtered);
      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [activeType, countryFilter, budgetFilter, durationFilter, seasonFilter, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-20 font-outfit relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[60rem] h-[60rem] bg-blue-50 rounded-full blur-[12rem] pointer-events-none -mr-80 -mt-80 z-0 opacity-70"></div>
      <div className="absolute bottom-0 left-0 w-[50rem] h-[50rem] bg-blue-50/20 rounded-full blur-[12rem] pointer-events-none -ml-80 -mb-80 z-0 opacity-70"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-8">
            <div className="max-w-3xl">
                <div className="inline-flex items-center space-x-2 bg-yellow-500/10 px-4 py-1.5 rounded-full mb-6 border border-yellow-500/20 shadow-sm">
                    <Globe className="w-4 h-4 text-yellow-600" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-yellow-600">Curated Global Tours</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 tracking-tighter leading-none">
                    International <span className="text-[#0A66C2]">Odysseys</span>
                </h1>
                <p className="text-xl text-gray-500 font-light leading-relaxed">
                    Embark on meticulously crafted journeys across the world's most iconic landscapes. From the neon streets of Tokyo to the sun-drenched coasts of Italy.
                </p>
            </div>
            
            {/* Currency Switcher */}
            <div className="flex bg-white/80 p-1 rounded-2xl shadow-xl border border-white/40 backdrop-blur-xl">
                <button 
                  onClick={() => setCurrency('USD')}
                  className={`flex items-center px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${currency === 'USD' ? 'bg-[#1b2f4c] text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}
                >
                    <DollarSign className="w-3.5 h-3.5 mr-1" />
                    USD
                </button>
                <button 
                  onClick={() => setCurrency('EUR')}
                  className={`flex items-center px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${currency === 'EUR' ? 'bg-[#1b2f4c] text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}
                >
                    <Euro className="w-3.5 h-3.5 mr-1" />
                    EUR
                </button>
            </div>
        </div>

        {/* Filter Bar - Modern Horizontal Design */}
        <div className="bg-white/80 backdrop-blur-2xl border border-white/40 shadow-2xl shadow-[#1b2f4c]/5 rounded-[2.5rem] p-6 mb-16 sticky top-24 z-30 flex flex-wrap lg:flex-nowrap items-center justify-between gap-6 transition-all duration-500">
            
            <div className="flex flex-wrap items-center gap-4">
                {/* Country Dropdown */}
                <div className="relative group min-w-[140px]">
                    <div className="flex items-center justify-between bg-gray-50/50 border border-gray-100 px-4 py-2.5 rounded-xl hover:border-blue-200 transition-all cursor-pointer">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">Country</span>
                        <select 
                            value={countryFilter}
                            onChange={(e) => setCountryFilter(e.target.value)}
                            className="bg-transparent text-[12px] font-bold text-gray-900 outline-none cursor-pointer appearance-none pr-6"
                        >
                            {countries.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 pointer-events-none" />
                    </div>
                </div>

                {/* Duration Dropdown */}
                <div className="relative group min-w-[150px]">
                    <div className="flex items-center justify-between bg-gray-50/50 border border-gray-100 px-4 py-2.5 rounded-xl hover:border-blue-200 transition-all cursor-pointer">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mr-2">Duration</span>
                        <select 
                            value={durationFilter}
                            onChange={(e) => setDurationFilter(e.target.value)}
                            className="bg-transparent text-[12px] font-bold text-gray-900 outline-none cursor-pointer appearance-none pr-6"
                        >
                            {durations.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 pointer-events-none" />
                    </div>
                </div>

                {/* Luxury / Category Toggle */}
                <button 
                  onClick={() => setActiveType(activeType === 'Luxury' ? 'All' : 'Luxury')}
                  className={`flex items-center px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all border ${activeType === 'Luxury' ? 'bg-[#0A66C2] text-white border-[#0A66C2] shadow-lg shadow-blue-100' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200'}`}
                >
                    <Compass className="w-4 h-4 mr-2" />
                    Luxury
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 lg:border-l lg:border-gray-100 lg:pl-6">
                
                {/* Season Filter */}
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Season:</span>
                    <div className="flex gap-2">
                        {['Summer', 'Winter'].map(s => (
                            <button
                                key={s}
                                onClick={() => setSeasonFilter(seasonFilter === s ? 'All' : s)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${seasonFilter === s ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sort dropdown */}
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sort:</span>
                    <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-gray-100 px-4 py-2.5 rounded-xl text-[12px] font-bold text-gray-900 outline-none cursor-pointer border border-transparent hover:border-gray-200 transition-all font-outfit"
                    >
                        {sortOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>

                {/* Reset Toggle */}
                <button 
                  onClick={() => {setCountryFilter('All'); setBudgetFilter('All'); setDurationFilter('All'); setSeasonFilter('All'); setActiveType('All'); setSortBy('Recommended');}}
                  className="p-2.5 rounded-xl bg-gray-900 text-white hover:bg-[#1b2f4c] transition-all shadow-md active:scale-95"
                  title="Reset Filters"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
            </div>
        </div>

        {/* Results Grid */}
        {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                    <div key={i} className="h-[500px] bg-gray-100 rounded-[2.5rem] animate-pulse"></div>
                ))}
            </div>
        ) : (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                    {trips.length > 0 ? (
                        trips.map(trip => (
                            <InternationalTripCard key={trip.id} trip={trip} currency={currency} />
                        ))
                    ) : (
                        <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border border-dashed border-gray-200 shadow-inner">
                            <Compass className="w-16 h-16 text-gray-200 mx-auto mb-6 animate-spin-slow" />
                            <h3 className="text-3xl font-black text-gray-400 uppercase tracking-tighter mb-4">No Odysseys Found</h3>
                            <p className="text-gray-400 max-w-md mx-auto font-light">
                                We couldn't find any trips matching your current filters. Try broadening your search for more discoveries.
                            </p>
                            <button 
                                onClick={() => {setCountryFilter('All'); setBudgetFilter('All'); setActiveType('All');}}
                                className="mt-10 bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-200/50 hover:-translate-y-1 transition-all"
                            >
                                Explore All Tours
                            </button>
                        </div>
                    )}
                </div>

                {/* Load More Button */}
                {trips.length > 0 && (
                    <div className="mt-24 flex flex-col items-center">
                        <button className="bg-[#1b2f4c] text-white px-12 py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl hover:bg-[#0A66C2] hover:-translate-y-1 transition-all flex items-center gap-4 group active:scale-95">
                            Load More Discoveries
                            <LayoutGrid className="w-4 h-4 text-yellow-500 group-hover:rotate-90 transition-transform duration-500" />
                        </button>
                        <p className="mt-8 text-[11px] font-black text-gray-400 uppercase tracking-widest">
                            Showing {trips.length} of {internationalData.length} Signature Trips
                        </p>
                    </div>
                )}
            </>
        )}

      </div>
    </div>
  );
};

export default InternationalTrips;
