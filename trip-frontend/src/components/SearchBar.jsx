import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Search, ChevronRight, Plus, Minus } from 'lucide-react';

const SearchBar = () => {
  const navigate = useNavigate();
  // Popover States
  const [activePopover, setActivePopover] = useState(null); // 'destination', 'dates', 'travelers', null

  // Data States
  const [destination, setDestination] = useState('');
  const [dates, setDates] = useState('Add dates');
  const [selectedStart, setSelectedStart] = useState(null);
  const [selectedEnd, setSelectedEnd] = useState(null);
  const [travelers, setTravelers] = useState({ adults: 2, children: 1, infants: 0 });

  // Error State
  const [error, setError] = useState('');

  const searchRef = useRef(null);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setActivePopover(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const mockDestinations = ['Goa', 'Shimla, Himachal Pradesh', 'Munnar, Kerala', 'Jaipur, Rajasthan', 'Leh-Ladakh', 'Manali, HP', 'Rishikesh, Uttarakhand'];

  const handleTravelerChange = (type, operation) => {
    setTravelers(prev => {
      const current = prev[type];
      if (operation === 'add') {
        return { ...prev, [type]: current + 1 };
      } else if (operation === 'subtract' && current > 0) {
        // Ensure at least 1 adult
        if (type === 'adults' && current === 1) return prev;
        return { ...prev, [type]: current - 1 };
      }
      return prev;
    });
  };

  const formattedTravelers = () => {
    let str = `${travelers.adults} Adult${travelers.adults > 1 ? 's' : ''}`;
    if (travelers.children > 0) str += `, ${travelers.children} Child${travelers.children > 1 ? 'ren' : ''}`;
    if (travelers.infants > 0) str += `, ${travelers.infants} Infant${travelers.infants > 1 ? 's' : ''}`;
    return str;
  };

  const handleSearch = () => {
    if (!destination) {
      setError('Please select a destination to continue.');
      setActivePopover('destination');
      return;
    }
    setError('');
    console.log(`Searching for trips to ${destination} on ${dates} for ${formattedTravelers()}`);
    navigate(`/trips?destination=${encodeURIComponent(destination)}`);
  };
  
  const handleDateClick = (day) => {
    if (!selectedStart || (selectedStart && selectedEnd)) {
      setSelectedStart(day);
      setSelectedEnd(null);
    } else {
      if (day > selectedStart) {
        setSelectedEnd(day);
      } else if (day < selectedStart) {
        setSelectedStart(day);
        setSelectedEnd(null);
      } else {
        setSelectedStart(null);
        setSelectedEnd(null);
      }
    }
  };

  const handleApplyDates = () => {
    if (selectedStart && selectedEnd) {
      setDates(`Nov ${selectedStart} - Nov ${selectedEnd}`);
    } else if (selectedStart) {
      setDates(`Nov ${selectedStart}`);
    } else {
      setDates('Add dates');
    }
    setActivePopover(null);
  };

  return (
    <div className="relative w-full mx-auto" ref={searchRef}>
      {/* Search Container */}
      <div className={`bg-white/95 backdrop-blur-xl p-2 rounded-full shadow-2xl flex flex-col md:flex-row items-center justify-between border ${error ? 'border-red-400' : 'border-white/20'} transition-all duration-300 hover:shadow-3xl`}>
        
        {/* Destination */}
        <div 
          className={`flex-1 flex items-center px-6 py-3 border-b md:border-b-0 md:border-r border-gray-200 w-full cursor-pointer hover:bg-gray-50 rounded-l-full transition-colors ${activePopover === 'destination' ? 'bg-gray-100/80 shadow-inner' : ''}`}
          onClick={() => setActivePopover('destination')}
        >
          <div className="text-[#0A66C2] mr-3">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-gray-800 tracking-widest uppercase mb-0.5">Destination</p>
            <input 
              type="text" 
              placeholder="Where are you going?" 
              className={`w-full focus:outline-none font-semibold bg-transparent text-gray-900 placeholder-gray-400 truncate text-sm md:text-base ${error ? 'placeholder-red-400 text-red-600' : ''}`}
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                setError('');
              }}
              onFocus={() => setActivePopover('destination')}
            />
          </div>
        </div>
        
        {/* Dates */}
        <div 
          className={`flex-1 flex items-center px-6 py-3 border-b md:border-b-0 md:border-r border-gray-200 w-full cursor-pointer hover:bg-gray-50 transition-colors ${activePopover === 'dates' ? 'bg-gray-100/80 shadow-inner' : ''}`}
          onClick={() => setActivePopover('dates')}
        >
          <div className="text-[#0A66C2] mr-3">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-800 tracking-widest uppercase mb-0.5">When</p>
            <p className={`font-semibold truncate text-sm md:text-base ${dates === 'Add dates' ? 'text-gray-400' : 'text-gray-900'}`}>{dates}</p>
          </div>
        </div>

        {/* Travelers */}
        <div 
          className={`flex-1 flex items-center px-6 py-3 w-full cursor-pointer hover:bg-gray-50 transition-colors ${activePopover === 'travelers' ? 'bg-gray-100/80 shadow-inner' : ''}`}
          onClick={() => setActivePopover('travelers')}
        >
          <div className="text-[#0A66C2] mr-3">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex-1 truncate pr-2">
            <p className="text-[10px] font-bold text-gray-800 tracking-widest uppercase mb-0.5">Travelers</p>
            <p className="text-gray-900 font-semibold truncate text-sm md:text-base">{formattedTravelers()}</p>
          </div>
        </div>
        
        {/* Search Button */}
        <button 
          onClick={handleSearch}
          className="bg-blue-600 hover:bg-blue-700 text-white w-full md:w-auto h-14 md:h-14 md:aspect-square rounded-full flex items-center justify-center transition-transform transform hover:scale-105 shadow-md md:mr-1 shrink-0 mt-2 md:mt-0"
        >
          <Search className="w-5 h-5 hidden md:block" />
          <span className="md:hidden font-semibold">Search Trips</span>
        </button>
      </div>

      {error && (
        <p className="absolute -bottom-6 left-6 text-sm text-red-400 font-medium animate-pulse">{error}</p>
      )}

      {/* Destination Popover */}
      {activePopover === 'destination' && (
        <div className="absolute top-full left-0 mt-4 w-full md:w-80 bg-white rounded-2xl shadow-2xl p-4 z-50 ring-1 ring-black/5">
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 px-2">Popular Searches</h4>
          <ul className="space-y-1">
            {mockDestinations.filter(d => d.toLowerCase().includes(destination.toLowerCase())).map((dest, i) => (
              <li 
                key={i} 
                className="flex items-center px-3 py-2.5 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors group"
                onClick={() => { setDestination(dest); setActivePopover(null); setError(''); }}
              >
                <div className="bg-gray-100 p-1.5 rounded-lg mr-3 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                  <MapPin className="w-4 h-4 text-gray-500 group-hover:text-blue-600" />
                </div>
                <span className="text-gray-700 font-medium">{dest}</span>
              </li>
            ))}
            {mockDestinations.filter(d => d.toLowerCase().includes(destination.toLowerCase())).length === 0 && (
              <li className="px-3 py-4 text-center text-gray-500 text-sm">No destinations found matching "{destination}"</li>
            )}
          </ul>
        </div>
      )}

      {/* Dates Popover (Mock Calendar) */}
      {activePopover === 'dates' && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 md:-translate-x-0 md:left-1/3 mt-4 w-[340px] bg-white rounded-2xl shadow-2xl p-6 z-50 ring-1 ring-black/5">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-bold text-gray-900">November 2026</h4>
            <div className="flex space-x-2">
              <button className="p-1 hover:bg-gray-100 rounded-full text-gray-400"><ChevronRight className="w-5 h-5 rotate-180" /></button>
              <button className="p-1 hover:bg-gray-100 rounded-full text-gray-800"><ChevronRight className="w-5 h-5" /></button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
              <div key={day} className="text-xs font-semibold text-gray-400">{day}</div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1 text-center">
            {/* Empty days */}
            <div className="p-2"></div><div className="p-2"></div>
            
            {/* Days 1-30 mock */}
            {Array.from({length: 30}, (_, i) => i + 1).map(day => {
              const isStart = day === selectedStart;
              const isEnd = day === selectedEnd;
              const inRange = selectedStart && selectedEnd && day > selectedStart && day < selectedEnd;
              const isPast = day < 5;
              
              return (
                <div key={day} className="relative">
                  {inRange && <div className="absolute inset-0 bg-[#0A66C2]/10 relative z-0"></div>}
                  {isStart && selectedEnd && <div className="absolute inset-y-0 right-0 w-1/2 bg-[#0A66C2]/10"></div>}
                  {isEnd && selectedStart && <div className="absolute inset-y-0 left-0 w-1/2 bg-[#0A66C2]/10"></div>}
                  
                  <button 
                    onClick={() => handleDateClick(day)}
                    disabled={isPast}
                    className={`relative w-8 h-8 mx-auto flex items-center justify-center rounded-full text-sm font-medium transition-colors z-10
                      ${isStart || isEnd ? 'bg-[#0A66C2] text-white shadow-lg scale-110' : ''}
                      ${!inRange && !isStart && !isEnd && !isPast ? 'hover:bg-gray-100 text-gray-700' : ''}
                      ${inRange ? 'text-[#0A66C2]' : ''}
                      ${isPast ? 'text-gray-300 cursor-not-allowed' : ''}
                    `}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-6 pt-4 border-t flex justify-end">
            <button onClick={() => { setDates('Add dates'); setSelectedStart(null); setSelectedEnd(null); setActivePopover(null); }} className="text-sm font-semibold text-gray-500 hover:text-gray-800 mr-4">Cancel</button>
            <button onClick={handleApplyDates} className="text-sm font-semibold text-[#0A66C2] hover:text-[#004182] transition-colors">Apply Dates</button>
          </div>
        </div>
      )}

      {/* Travelers Popover */}
      {activePopover === 'travelers' && (
        <div className="absolute top-full right-0 mt-4 w-80 bg-white rounded-2xl shadow-2xl p-6 z-50 ring-1 ring-black/5">
          
          {/* Adults */}
          <div className="flex justify-between items-center py-4 border-b border-gray-100">
            <div>
              <p className="font-bold text-gray-900">Adults</p>
              <p className="text-xs text-gray-500">Ages 13 or above</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => handleTravelerChange('adults', 'subtract')}
                disabled={travelers.adults <= 1}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${travelers.adults <= 1 ? 'border-gray-200 text-gray-300' : 'border-gray-300 text-gray-600 hover:border-gray-800 hover:text-gray-900'}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-4 text-center font-medium text-gray-900">{travelers.adults}</span>
              <button 
                onClick={() => handleTravelerChange('adults', 'add')}
                className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-800 hover:text-gray-900 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Children */}
          <div className="flex justify-between items-center py-4 border-b border-gray-100">
            <div>
              <p className="font-bold text-gray-900">Children</p>
              <p className="text-xs text-gray-500">Ages 2–12</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => handleTravelerChange('children', 'subtract')}
                disabled={travelers.children <= 0}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${travelers.children <= 0 ? 'border-gray-200 text-gray-300' : 'border-gray-300 text-gray-600 hover:border-gray-800 hover:text-gray-900'}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-4 text-center font-medium text-gray-900">{travelers.children}</span>
              <button 
                onClick={() => handleTravelerChange('children', 'add')}
                className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-800 hover:text-gray-900 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Infants */}
          <div className="flex justify-between items-center py-4">
            <div>
              <p className="font-bold text-gray-900">Infants</p>
              <p className="text-xs text-gray-500">Under 2</p>
            </div>
            <div className="flex items-center space-x-3">
              <button 
                onClick={() => handleTravelerChange('infants', 'subtract')}
                disabled={travelers.infants <= 0}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${travelers.infants <= 0 ? 'border-gray-200 text-gray-300' : 'border-gray-300 text-gray-600 hover:border-gray-800 hover:text-gray-900'}`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-4 text-center font-medium text-gray-900">{travelers.infants}</span>
              <button 
                onClick={() => handleTravelerChange('infants', 'add')}
                className="w-8 h-8 rounded-full border border-gray-300 text-gray-600 flex items-center justify-center hover:border-gray-800 hover:text-gray-900 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default SearchBar;
