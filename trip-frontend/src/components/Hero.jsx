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
            Plan Your <span className="text-yellow-500">Perfect</span><br /> Trip.
          </h1>
          <p className="text-lg md:text-xl text-gray-300 font-light leading-relaxed max-w-xl">
            Experience the India's most breathtaking landscapes with personalized itineraries crafted by experts. Your next story starts here.
          </p>
        </div>

        {/* Call to Actions (Main) - Clean Minimal UI */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mt-4">
          <button
            onClick={() => {
              const user = localStorage.getItem('loggedInUser');
              if (user) {
                navigate('/trips');
              } else {
                navigate('/signup');
              }
            }}
            className="bg-[#0A66C2] hover:bg-[#004182] text-white px-10 py-5 rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl shadow-blue-500/30 flex items-center justify-center group w-full sm:w-auto active:scale-95"
          >
            Book Trip <ArrowRight className="w-4 h-4 ml-3 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>

      </div>

      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-gray-50 to-transparent pointer-events-none"></div>
    </section>
  );
};

export default Hero;
