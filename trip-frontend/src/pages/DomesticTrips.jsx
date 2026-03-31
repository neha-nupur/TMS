import React, { useState, useEffect } from 'react';
import { Filter, ChevronDown, MapPin, Gauge, ShieldAlert, RotateCcw, LayoutGrid, Search, Globe, Filter as FilterIcon } from 'lucide-react';
import { domesticData } from '../data/domesticData';
import DomesticTripCard from '../components/DomesticTripCard';

const DomesticTrips = () => {
  const [loading, setLoading] = useState(true);
  const [trips, setTrips] = useState([]);
  const [stateFilter, setStateFilter] = useState('All India');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [budgetVal, setBudgetVal] = useState(100000);
  const [paceFilter, setPaceFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');

  // Filter Options
  const states = ['All India', 'Himachal Pradesh', 'Kerala', 'Ladakh', 'Rajasthan', 'Goa', 'Uttarakhand'];
  const seasons = ['Summer', 'Winter', 'Monsoon'];
  const tripTypes = ['Family', 'Trekking', 'College', 'Adventure', 'Cultural'];
  const paces = ['All', 'Relaxed', 'Moderate', 'Fast', 'Extremely Fast'];
  const risks = ['All', 'Low Risk', 'Medium Risk', 'High Risk'];

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    
    const timer = setTimeout(() => {
      let filtered = [...domesticData];

      // State Filter
      if (stateFilter !== 'All India') filtered = filtered.filter(t => t.state === stateFilter);
      
      // Season Filter
      if (seasonFilter !== 'All') filtered = filtered.filter(t => t.season === seasonFilter);

      // Type Filter
      if (typeFilter !== 'All') filtered = filtered.filter(t => t.category.toLowerCase() === typeFilter.toLowerCase());

      // Budget Filter
      filtered = filtered.filter(t => t.priceINR <= budgetVal);

      // Pace Filter
      if (paceFilter !== 'All') filtered = filtered.filter(t => t.pace === paceFilter);

      // Risk Filter
      if (riskFilter !== 'All') filtered = filtered.filter(t => t.risk === riskFilter);

      setTrips(filtered);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [stateFilter, seasonFilter, typeFilter, budgetVal, paceFilter, riskFilter]);

  const handleReset = () => {
    setStateFilter('All India');
    setSeasonFilter('All');
    setTypeFilter('All');
    setBudgetVal(100000);
    setPaceFilter('All');
    setRiskFilter('All');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-20 font-outfit relative overflow-hidden">
      
      {/* Background Decorative Blurs */}
      <div className="absolute top-0 left-0 w-[60rem] h-[60rem] bg-blue-50/50 rounded-full blur-[12rem] pointer-events-none -ml-80 -mt-80 z-0 opacity-60"></div>
      <div className="absolute bottom-0 right-0 w-[50rem] h-[50rem] bg-orange-50/20 rounded-full blur-[12rem] pointer-events-none -mr-80 -mb-80 z-0 opacity-60"></div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        <div className="flex flex-col lg:flex-row gap-12">
            
            {/* Sidebar Filters */}
            <aside className="lg:w-1/4">
                <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl shadow-[#1b2f4c]/5 rounded-[2.5rem] p-8 sticky top-32 transition-all duration-500">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h2 className="text-xl font-black text-gray-900 tracking-tight">Filters</h2>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Refine your journey</p>
                        </div>
                        <button 
                            onClick={handleReset}
                            className="text-[10px] font-black text-[#0A66C2] uppercase tracking-[0.2em] hover:text-[#1b2f4c] transition-colors"
                        >
                            Reset All
                        </button>
                    </div>

                    <div className="space-y-10">
                        {/* State Filter */}
                        <div className="space-y-4">
                            <label className="flex items-center text-[11px] font-black text-gray-900 uppercase tracking-widest">
                                <Globe className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
                                State
                            </label>
                            <div className="relative group">
                                <select 
                                    value={stateFilter}
                                    onChange={(e) => setStateFilter(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-blue-200 transition-all appearance-none pr-10"
                                >
                                    {states.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>

                        {/* Season Filter */}
                        <div className="space-y-4">
                            <label className="flex items-center text-[11px] font-black text-gray-900 uppercase tracking-widest">
                                <FilterIcon className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
                                Season
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {seasons.map(s => (
                                    <button 
                                        key={s}
                                        onClick={() => setSeasonFilter(seasonFilter === s ? 'All' : s)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                            seasonFilter === s ? 'bg-[#1b2f4c] text-white border-[#1b2f4c] shadow-lg' : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200'
                                        }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Trip Type */}
                        <div className="space-y-4">
                            <label className="flex items-center text-[11px] font-black text-gray-900 uppercase tracking-widest">
                                <LayoutGrid className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
                                Trip Type
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {tripTypes.map(t => (
                                    <button 
                                        key={t}
                                        onClick={() => setTypeFilter(typeFilter === t ? 'All' : t)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                            typeFilter === t ? 'bg-blue-50 text-[#0A66C2] border-[#0A66C2] shadow-sm' : 'bg-gray-50 text-gray-400 border-gray-100 hover:border-gray-200'
                                        }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Budget Filter */}
                        <div className="space-y-5">
                            <label className="flex items-center text-[11px] font-black text-gray-900 uppercase tracking-widest">
                                <DollarSign className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
                                Budget (Max ₹{budgetVal.toLocaleString('en-IN')})
                            </label>
                            <input 
                                type="range" 
                                min="5000" 
                                max="100000" 
                                step="5000"
                                value={budgetVal}
                                onChange={(e) => setBudgetVal(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#0A66C2]"
                            />
                            <div className="flex justify-between text-[10px] font-black text-gray-300 uppercase tracking-widest">
                                <span>₹5K</span>
                                <span>₹1L+</span>
                            </div>
                        </div>

                        {/* Pace Level */}
                        <div className="space-y-4">
                            <label className="flex items-center text-[11px] font-black text-gray-900 uppercase tracking-widest">
                                <Gauge className="w-3.5 h-3.5 mr-2 text-[#0A66C2]" />
                                Pace Level
                            </label>
                            <div className="relative group">
                                <select 
                                    value={paceFilter}
                                    onChange={(e) => setPaceFilter(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-blue-200 transition-all appearance-none pr-10"
                                >
                                    {paces.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:w-3/4">
                
                {/* Results Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">Available Experiences</h1>
                        <p className="text-lg text-gray-500 font-light max-w-2xl leading-relaxed">
                            Showing <span className="font-bold text-gray-900">{trips.length} premium curated trips</span> across India, intelligently filtered for your preference.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition-all active:scale-95">
                            <LayoutGrid className="w-5 h-5" />
                        </button>
                        <button className="p-3 bg-white border border-gray-200 rounded-xl shadow-sm text-gray-400 hover:bg-gray-50 hover:text-gray-900 transition-all active:scale-95">
                            <Search className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-[550px] bg-white border border-gray-100 rounded-[2.5rem] animate-pulse"></div>
                        ))}
                    </div>
                ) : (
                    <>
                        {trips.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-fade-in">
                                {trips.map(trip => (
                                    <DomesticTripCard key={trip.id} trip={trip} />
                                ))}
                            </div>
                        ) : (
                            <div className="py-40 text-center bg-white rounded-[3rem] border border-dashed border-gray-200 shadow-inner">
                                <RotateCcw className="w-16 h-16 text-gray-200 mx-auto mb-6 animate-spin-slow" />
                                <h3 className="text-3xl font-black text-gray-400 uppercase tracking-tighter mb-4">No Indian Gems Found</h3>
                                <p className="text-gray-400 max-w-md mx-auto font-light leading-relaxed">
                                    We couldn't find any trips matching your current sideboard filters. Try resetting or adjusting your budget.
                                </p>
                                <button 
                                    onClick={handleReset}
                                    className="mt-10 bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-200/50 hover:bg-[#1b2f4c] transition-all"
                                >
                                    Show All India
                                </button>
                            </div>
                        )}

                        {trips.length > 0 && (
                            <div className="mt-20 flex justify-center">
                                <button className="bg-white border border-gray-200 text-[#1b2f4c] px-12 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[11px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95">
                                    Load More Experiences
                                </button>
                            </div>
                        )}
                    </>
                )}
            </main>

        </div>

      </div>
    </div>
  );
};

// Internal Helper for DollarSign as Rupee is common
const DollarSign = ({ className }) => (
    <span className={`${className} font-black text-xs leading-none`}>₹</span>
);

export default DomesticTrips;
