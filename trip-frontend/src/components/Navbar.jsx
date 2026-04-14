import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, ChevronDown, Globe, User, Map, MapPin, 
  Building, Compass, Utensils, LogOut, LayoutDashboard,
  Calendar, Heart
} from 'lucide-react';

// --- Sub-component: Desktop Dropdown Menu ---
const NavDropdown = ({ title, icon: Icon, dropdown, isScrolled, isHome }) => {
  const [isOpen, setIsOpen] = useState(false);
  const items = dropdown || [];

  return (
    <div 
      className="relative group px-3 py-2"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className={`flex items-center text-[13px] font-bold uppercase tracking-wider transition-all duration-300 hover:text-[#0A66C2] ${
        isHome && !isScrolled ? 'text-white' : 'text-gray-800'
      }`}>
        {Icon && <Icon className="w-4 h-4 mr-1.5 opacity-80" />}
        {title}
        <ChevronDown className={`w-4 h-4 ml-1 opacity-70 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {/* Dropdown Panel with Animation */}
      <div className={`absolute top-full left-0 pt-4 transition-all duration-300 ${
        isOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
      } w-64 z-50`}>
        <div className="bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 overflow-hidden border border-gray-100">
          <div className="py-2 bg-gray-50/50 border-b border-gray-100 px-4 py-2">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">{title} Options</span>
          </div>
          <div className="py-1">
            {items.map((item, i) => (
              <NavLink 
                key={i} 
                to={item.path} 
                className={({ isActive }) => `
                  flex items-center px-4 py-1.5 text-[12px] font-bold uppercase tracking-widest transition-all
                  ${isActive ? 'bg-blue-50 text-[#0A66C2] border-r-4 border-blue-600' : 'text-gray-700 hover:bg-gray-50 hover:text-[#0A66C2]'}
                `}
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Sub-component: Mobile Menu ---
const MobileMenu = ({ isOpen, onClose, navLinks, user, onLogout }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);

  const toggleDropdown = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`} 
        onClick={onClose}
      ></div>
      
      {/* Side Panel */}
      <div className={`lg:hidden fixed inset-y-0 right-0 z-50 w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 flex items-center justify-between border-b border-gray-100">
            <Link to="/" className="text-2xl font-black text-[#0A66C2] flex items-center tracking-tighter" onClick={onClose}>
              <Globe className="w-7 h-7 mr-2" />
              VOYAGER
            </Link>
            <button onClick={onClose} className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* Main Navigation */}
          <div className="flex-1 overflow-y-auto py-4 px-6 custom-scrollbar">
            <div className="space-y-2">
              <NavLink to="/" className="block py-3 text-lg font-bold text-gray-900 border-b border-gray-50 hover:text-[#0A66C2]" onClick={onClose}>Home</NavLink>
              <NavLink to="/about" className="block py-3 text-lg font-bold text-gray-900 border-b border-gray-50 hover:text-[#0A66C2]" onClick={onClose}>About</NavLink>
              <NavLink to="/contact" className="block py-3 text-lg font-bold text-gray-900 border-b border-gray-50 hover:text-[#0A66C2]" onClick={onClose}>Contact</NavLink>
              
              {navLinks.map((link, index) => (
                <div key={index} className="py-2">
                  <button 
                    onClick={() => toggleDropdown(index)}
                    className="flex items-center justify-between w-full py-2 text-lg font-bold text-gray-900 focus:outline-none"
                  >
                    <div className="flex items-center">
                      {link.icon && <link.icon className="w-5 h-5 mr-3 text-[#0A66C2]" />}
                      {link.title}
                    </div>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${activeDropdown === index ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <div className={`mt-2 ml-8 space-y-2 overflow-hidden transition-all duration-300 ${activeDropdown === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                    {link.dropdown && link.dropdown.map((item, i) => (
                      <NavLink key={i} to={item.path} className="block py-2 text-gray-600 hover:text-[#0A66C2] font-medium" onClick={onClose}>
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Auth Footer */}
          <div className="p-6 border-t border-gray-100 bg-gray-50">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center p-3 bg-white rounded-2xl shadow-sm border border-gray-100">
                  <div className="w-10 h-10 bg-[#0A66C2] rounded-full flex items-center justify-center text-white">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-bold text-gray-900">{user.fullName || 'User'}</p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">{user.role || 'Traveler'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/dashboard" className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-gray-100 hover:border-blue-200" onClick={onClose}>
                    <LayoutDashboard className="w-5 h-5 text-blue-600 mb-1" />
                    <span className="text-[10px] font-bold uppercase">Panel</span>
                  </Link>
                  <button onClick={() => { onLogout(); onClose(); }} className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-gray-100 text-red-500 hover:bg-red-50 transition-colors">
                    <LogOut className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase">Exit</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="flex-1 text-center bg-white text-gray-900 py-3.5 rounded-2xl font-bold border border-gray-200 hover:bg-gray-50 shadow-sm" onClick={onClose}>Login</Link>
                <Link to="/signup" className="flex-1 text-center bg-[#0A66C2] text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700" onClick={onClose}>Join Now</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

// --- Main Navbar Component ---
const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  // State initialization
  useEffect(() => {
    const checkUser = () => {
      try {
        const loggedInUser = localStorage.getItem('loggedInUser');
        if (loggedInUser) {
          setUser(JSON.parse(loggedInUser));
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Error parsing user from localStorage:", err);
        setUser(null);
      }
    };
    checkUser();
  }, [location]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setUser(null);
    setShowProfileMenu(false);
    navigate('/');
  };

  const navLinks = [
    {
      title: 'Trips',
      icon: Map,
      path: '/trips',
      dropdown: [
        { name: 'Explore All Trips', path: '/trips' },
        { name: 'School Trips', path: '/trips/school' },
        { name: 'College Trips', path: '/trips/college' },
        { name: 'Trekking Trips', path: '/trips/trekking' },
        { name: 'Family Trips', path: '/trips/family' },
        { name: 'Friends Trips', path: '/trips/friends' }
      ]
    },
    {
      title: 'Hotels',
      icon: Building,
      path: '/hotels',
      dropdown: [
        { name: 'Explore Hotels', path: '/hotels' }
      ]
    },
    {
      title: 'Activities',
      icon: Compass,
      path: '/activities',
      dropdown: [
        { name: 'Explore Activities', path: '/activities' }
      ]
    },
    {
      title: 'Food',
      icon: Utensils,
      path: '/food',
      dropdown: [
        { name: 'Explore Culinary', path: '/food' }
      ]
    }
  ];

  // Dynamic Styles
  const navClasses = `fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${
    isScrolled 
      ? 'bg-white/80 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] py-3' 
      : isHome 
        ? 'bg-transparent py-6' 
        : 'bg-white/90 backdrop-blur-md border-b border-gray-100 py-4'
  }`;

  const textClasses = isHome && !isScrolled ? 'text-white' : 'text-gray-900';
  const logoClasses = isHome && !isScrolled ? 'text-white' : 'text-[#0A66C2]';

  return (
    <nav className={navClasses}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex justify-between items-center h-14">
          
          {/* 1. Brand Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className={`text-2xl font-black flex items-center transition-all hover:scale-105 tracking-tighter ${logoClasses}`}>
              <Globe className={`w-8 h-8 mr-2 transition-transform duration-1000 ${isScrolled ? 'rotate-[360deg]' : ''}`} />
              VOYAGER
            </Link>
          </div>
          
          {/* 2. Desktop Primary Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            <NavLink to="/" className={({ isActive }) => `px-3 py-2 text-[13px] font-bold uppercase tracking-wider transition-colors hover:text-[#0A66C2] ${textClasses} ${isActive ? 'text-[#0A66C2] underline decoration-2 underline-offset-8' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `px-3 py-2 text-[13px] font-bold uppercase tracking-wider transition-colors hover:text-[#0A66C2] ${textClasses} ${isActive ? 'text-[#0A66C2] underline decoration-2 underline-offset-8' : ''}`}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `px-3 py-2 text-[13px] font-bold uppercase tracking-wider transition-colors hover:text-[#0A66C2] ${textClasses} ${isActive ? 'text-[#0A66C2] underline decoration-2 underline-offset-8' : ''}`}>
              Contact
            </NavLink>
            
            {navLinks.map((link, index) => (
              <NavDropdown 
                key={index} 
                {...link} 
                isScrolled={isScrolled} 
                isHome={isHome} 
              />
            ))}
          </div>
          
          {/* 3. Right Section: Profile / Auth */}
          <div className="hidden lg:flex items-center space-x-6">
             {user ? (
                <div className="relative">
                  <button 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className={`flex items-center justify-between bg-white border border-gray-100 rounded-full py-1.5 pl-4 pr-1.5 shadow-sm hover:shadow-md transition-all active:scale-95 group overflow-hidden`}
                  >
                    <p className="text-[12px] font-bold text-gray-800 mr-3">
                      {user.fullName ? user.fullName.split(' ')[0] : 'User'}
                    </p>
                    <div className="bg-[#0A66C2] text-white rounded-full p-2 group-hover:rotate-12 transition-transform">
                      <User className="w-4 h-4" />
                    </div>
                  </button>

                  {/* Profile Dropdown Panel */}
                  <div className={`absolute top-full right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl ring-1 ring-black/5 overflow-hidden transition-all duration-300 ${
                    showProfileMenu ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
                  }`}>
                    <div className="px-4 py-4 bg-gray-50/50 border-b border-gray-100">
                      <p className="text-xs font-black uppercase text-[#0A66C2]">{user.fullName || 'User'}</p>
                      <p className="text-[10px] text-gray-500 truncate">{user.email || 'traveler@voyager.com'}</p>
                    </div>
                    <div className="py-2">
                       <NavLink to="/dashboard" className="flex items-center px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                         <LayoutDashboard className="w-4 h-4 mr-3 text-blue-500" /> Dashboard
                       </NavLink>
                       <NavLink to="/dashboard/my-trips" className="flex items-center px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                         <Calendar className="w-4 h-4 mr-3 text-emerald-500" /> My Bookings
                       </NavLink>
                       <NavLink to="/dashboard/wishlist" className="flex items-center px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                         <Heart className="w-4 h-4 mr-3 text-rose-500" /> Wishlist
                       </NavLink>
                       <hr className="my-1 border-gray-100" />
                       <button onClick={handleLogout} className="w-full flex items-center px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors">
                         <LogOut className="w-4 h-4 mr-3" /> Logout
                       </button>
                    </div>
                  </div>
                </div>
             ) : (
                <div className="flex items-center space-x-2">
                  <Link to="/login" className={`px-5 py-2.5 text-[12px] font-bold uppercase tracking-widest transition-all rounded-xl hover:bg-black/5 ${textClasses}`}>
                    Login
                  </Link>
                  <Link to="/signup" className="bg-[#0A66C2] hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-100 group">
                    Sign Up <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </Link>
                </div>
             )}
          </div>

          {/* 4. Mobile Menu Toggle */}
          <div className="lg:hidden flex items-center">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className={`p-2.5 rounded-xl bg-gray-100/50 backdrop-blur-md ${textClasses}`}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. Mobile Menu Overlay & Panel */}
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        navLinks={navLinks} 
        user={user} 
        onLogout={handleLogout}
      />
    </nav>
  );
};

export default Navbar;
