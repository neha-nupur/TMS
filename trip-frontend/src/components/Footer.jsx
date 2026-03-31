import React from 'react';
import { Instagram, Facebook, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white py-16 mt-auto border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-12 lg:gap-20">
        
        <div className="md:col-span-1">
          <h2 className="text-xl font-black mb-4 text-[#0A66C2] tracking-tighter uppercase">
            Voyager
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6 font-light pe-4">
            Elevating the global travel experience through meticulous curation and unparalleled service.
          </p>
          <div className="flex space-x-4">
            <a href="#" className="text-gray-400 hover:text-[#0A66C2] transition-colors font-medium">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="#" className="text-gray-400 hover:text-[#0A66C2] transition-colors font-medium">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="#" className="text-gray-400 hover:text-[#0A66C2] transition-colors font-medium">
              <Twitter className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
           <h3 className="text-[11px] font-black mb-6 text-gray-400 uppercase tracking-[0.2em]">Destinations</h3>
           <ul className="space-y-3">
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Curated Trips</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Luxury Villas</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Yacht Rentals</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Private Jets</a></li>
           </ul>
        </div>

        <div>
           <h3 className="text-[11px] font-black mb-6 text-gray-400 uppercase tracking-[0.2em]">Categories</h3>
           <ul className="space-y-3">
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Style Retreat</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Wellness</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Expedition & Adventure</a></li>
             <li><a href="#" className="text-gray-500 hover:text-[#0A66C2] text-[13px] transition-colors font-medium">Corporate</a></li>
           </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-6 text-gray-900 tracking-wider">Voyager Office</h3>
          <p className="text-gray-500 text-sm mb-4 font-light leading-relaxed">
            Our dedicated team of professionals are constantly ready and looking forward to helping you.
          </p>
          <div className="flex mt-2">
            <input 
              type="text" 
              placeholder="Your email address" 
              className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-l-full block w-full p-2.5 px-4 focus:outline-none font-light" 
            />
            <button className="bg-[#0A66C2] hover:bg-[#004182] text-white font-black text-[11px] uppercase tracking-widest rounded-r-xl px-6 py-2.5 transition-all shadow-sm">
               Subscribe
            </button>
          </div>
        </div>

      </div>
      
      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 font-light">
        <div className="mb-4 md:mb-0">
          &copy; {new Date().getFullYear()} Voyager Inc. All rights reserved.
        </div>
        <div className="flex space-x-6">
          <a href="#" className="hover:text-[#0A66C2] transition-colors font-medium">Terms</a>
          <a href="#" className="hover:text-[#0A66C2] transition-colors font-medium">Privacy</a>
          <a href="#" className="hover:text-[#0A66C2] transition-colors font-medium">Cookie Settings</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
