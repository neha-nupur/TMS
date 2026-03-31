import React from 'react';
import SearchBar from './SearchBar';
import { RefreshCcw, Filter, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative w-full -mt-20 z-40">
      {/* Background Image with animated scale - Wrapper for overflow control */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div 
          className="bg-cover bg-center bg-no-repeat transition-transform duration-[20s] ease-linear hover:scale-105 h-full w-full"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop')" }}
        >
          {/* Advanced Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#1b2f4c]/90 via-[#1b2f4c]/50 to-transparent"></div>
        </div>
      </div>

      {/* Hero Content text-left alignment */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 min-h-screen pt-44 pb-20 flex flex-col justify-center items-start">
        
        {/* Animated Heading Text */}
        <div className="max-w-3xl mb-12">

          <div className="inline-block py-1 px-3 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[10px] font-bold tracking-widest uppercase mb-5 shadow-sm">
            Curated Global Destinations
          </div>
          
          <h1 className="text-6xl md:text-[5.5rem] font-black text-white leading-[1.05] tracking-tight mb-8">
            Plan Your <span className="text-white">Perfect</span><br/> Trip.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 font-light leading-relaxed max-w-xl">
            Experience the world's most breathtaking landscapes with personalized itineraries crafted by experts. Your next story starts here.
          </p>
        </div>

        {/* Modular Search Bar Component */}
        <div className="w-full max-w-4xl relative z-40 mb-8">
          <SearchBar />
        </div>

        {/* Quick Filters / Tags (Below Search Bar) */}
        <div className="flex flex-col md:flex-row items-center md:items-start opacity-90 max-w-4xl mb-12">
          
          <div className="flex items-center space-x-3 text-sm text-gray-300 mb-4 md:mb-0 mr-6">
            <span className="font-bold uppercase tracking-widest text-[10px] text-white/70">Trending:</span>
            <div className="flex space-x-2">
              {['Maldives', 'Bali', 'Kyoto'].map(tag => (
                <button 
                   key={tag} 
                   onClick={() => navigate('/trips')}
                   className="px-4 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10 cursor-pointer text-[11px] font-semibold"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          
          <div className="hidden md:block w-px h-5 bg-white/20 mx-4 mt-1"></div>

          <div className="flex space-x-6 text-sm mt-1">
            <button className="flex items-center text-[11px] font-semibold text-gray-300 hover:text-white transition-colors">
              <Filter className="w-3.5 h-3.5 mr-1.5" /> Quick Filters
            </button>
            <button className="flex items-center text-[11px] font-semibold text-gray-300 hover:text-white transition-colors">
              <RefreshCcw className="w-3.5 h-3.5 mr-1.5" /> Recent Searches
            </button>
          </div>
        </div>

        {/* Call to Actions (Secondary) */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <button 
             onClick={() => navigate('/trips')}
             className="bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center group w-full sm:w-auto"
          >
            Explore Trips <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
          <button 
             onClick={() => navigate('/destinations/popular')}
             className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border border-white/20 px-8 py-3.5 rounded-xl font-bold transition-all w-full sm:w-auto text-center"
          >
            View Popular Trips
          </button>
        </div>

      </div>

      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none"></div>
    </section>
  );
};

export default Hero;
