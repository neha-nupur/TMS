import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { destinationData } from '../data/destinationData';
import { ArrowLeft, MapPin, Wind, Users, Star, Info, LayoutGrid } from 'lucide-react';

const DestinationDetail = () => {
  const { destinationId } = useParams();
  const navigate = useNavigate();
  const [dest, setDest] = useState(null);

  useEffect(() => {
    const found = destinationData.find(d => d.destinationId === parseInt(destinationId));
    setDest(found);
  }, [destinationId]);

  if (!dest) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 uppercase font-black text-gray-400 animate-pulse tracking-widest text-lg">
      Exploring Destination...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-[10px] font-black text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-[0.2em] mb-12 group"
        >
          <ArrowLeft className="w-4 h-4 mr-2.5 group-hover:-translate-x-1 transition-transform" />
          Back to Discovery
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Visual Side */}
          <div className="relative group">
            <div className="aspect-[4/5] rounded-[3.5rem] overflow-hidden shadow-2xl shadow-blue-100 border-8 border-white group-hover:shadow-blue-200 transition-all duration-700">
               <img src={dest.image} alt={dest.destinationName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
            </div>
            
            {/* Stat Overlays */}
            <div className="absolute -bottom-8 -right-8 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 max-w-[220px] backdrop-blur-md">
                <div className="flex items-center space-x-3 mb-3">
                   <Star className="w-5 h-5 text-amber-500 fill-current" />
                   <span className="text-2xl font-black text-gray-900 tracking-tighter">{dest.rating}</span>
                </div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Trusted by</p>
                <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">{dest.reviews} Regulars</p>
            </div>
          </div>

          {/* Info Side */}
          <div className="flex flex-col justify-center">
             <div className="flex items-center space-x-3 mb-8">
                <span className="px-5 py-1.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100">
                    {dest.bestSeason} Choice
                </span>
                <span className="px-5 py-1.5 rounded-full bg-white text-gray-900 text-[10px] font-black uppercase tracking-widest shadow-sm border border-gray-100">
                    {dest.climate} Climate
                </span>
             </div>

             <h1 className="text-6xl md:text-7xl font-black text-gray-900 mb-6 leading-[0.9] tracking-tighter">
                {dest.destinationName}<span className="text-blue-600">.</span>
             </h1>

             <div className="flex items-center text-xl text-gray-400 font-medium mb-10">
                <MapPin className="w-6 h-6 mr-3 text-blue-500" />
                <span>{dest.state}, {dest.country}</span>
             </div>

             <p className="text-2xl text-gray-500 font-light leading-relaxed mb-12 italic border-l-8 border-blue-600 pl-10 bg-white p-10 rounded-[2.5rem] shadow-sm">
                "Experience the legendary {dest.climate} atmosphere of {dest.destinationName}. Perfect for travelers seeking a {dest.bestSeason.toLowerCase()} escape with {dest.crowdLevel.toLowerCase()} crowd levels."
             </p>

             <div className="grid grid-cols-2 gap-10 mb-12">
                <div className="bg-white p-7 rounded-[2rem] border border-gray-50 flex items-center space-x-5 shadow-sm group hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform"><Wind className="w-7 h-7" /></div>
                    <div>
                        <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Climate</p>
                        <p className="text-md font-black text-gray-900">{dest.climate}</p>
                    </div>
                </div>
                <div className="bg-white p-7 rounded-[2rem] border border-gray-50 flex items-center space-x-5 shadow-sm group hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform"><Users className="w-7 h-7" /></div>
                    <div>
                        <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Crowd Status</p>
                        <p className="text-md font-black text-gray-900">{dest.crowdLevel}</p>
                    </div>
                </div>
             </div>

             <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="flex-1 w-full bg-gray-900 text-white px-10 py-5 rounded-[2rem] font-black flex items-center justify-between group cursor-pointer hover:bg-blue-600 transition-all shadow-2xl hover:shadow-blue-200">
                    <span className="uppercase tracking-widest text-xs">Plan a Trip Here</span>
                    <LayoutGrid className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                </div>
                <div className="px-10 py-5 rounded-[2rem] border-2 border-gray-100 flex flex-col items-center justify-center min-w-[150px]">
                    <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1 leading-none">Starting from</span>
                    <span className="text-xl font-black text-gray-900">{dest.priceRange.split(' - ')[0]}</span>
                </div>
             </div>
          </div>
        </div>

        {/* Info Boxes */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
                { title: 'Best for', desc: `${dest.bestSeason} Vacations`, icon: <Star className="w-5 h-5" /> },
                { title: 'State', desc: dest.state, icon: <MapPin className="w-5 h-5" /> },
                { title: 'Safety', desc: 'Secure Destination', icon: <ShieldCheck className="w-5 h-5" /> }
            ].map(box => (
                <div key={box.title} className="bg-white/50 backdrop-blur-md p-8 rounded-[2rem] border border-gray-100 flex items-center space-x-6">
                    <div className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center">{box.icon}</div>
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{box.title}</p>
                        <p className="text-lg font-black text-gray-900">{box.desc}</p>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

// Help helper
const ShieldCheck = ({ className }) => {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>
    )
}

export default DestinationDetail;
