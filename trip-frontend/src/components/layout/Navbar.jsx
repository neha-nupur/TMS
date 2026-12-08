import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Globe, Menu, X, ChevronDown, User, LayoutDashboard,
  Calendar, Heart, Shield, LogOut, Compass
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Book Travel', to: '/transport' },
    { label: 'Destinations', to: '/destinations' },
    { label: 'Plan a Trip', to: '/plan-trip' },
    { label: 'Group Trips', to: '/group-trips' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
  ];

  const transparent = isHome && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        transparent
          ? 'bg-slate-950/35 backdrop-blur-md border-b border-white/10'
          : 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm group-hover:bg-teal-500 transition-colors">
            <Globe className="w-5 h-5" />
          </div>
          <span className={`text-xl font-extrabold tracking-tight ${transparent ? 'text-white' : 'text-slate-900'}`}>
            VOYAGER
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? transparent
                      ? 'bg-white/15 text-teal-300'
                      : 'bg-teal-50 text-teal-700'
                    : transparent
                    ? 'text-slate-100 hover:text-white hover:bg-white/10'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Auth / Profile */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard/my-trips"
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  transparent ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                My Bookings
              </Link>
              <div className="relative">
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className={`flex items-center gap-2 pl-3 pr-2.5 py-1.5 rounded-full border transition-all ${
                    transparent
                      ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold">
                    {(user?.fullName || 'U')[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold max-w-[110px] truncate">
                    {user?.fullName?.split(' ')[0] || 'Traveler'}
                  </span>
                  <ChevronDown className="w-4 h-4 opacity-70" />
                </button>

                {profileOpen && (
                  <div
                    onMouseLeave={() => setProfileOpen(false)}
                    className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <LayoutDashboard className="w-4 h-4 text-teal-600" /> Dashboard
                    </Link>
                    <Link
                      to="/dashboard/my-trips"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Calendar className="w-4 h-4 text-teal-600" /> My Bookings
                    </Link>
                    <Link
                      to="/dashboard/wishlist"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Heart className="w-4 h-4 text-orange-500" /> Wishlist
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <User className="w-4 h-4 text-slate-500" /> Profile Settings
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-teal-700 bg-teal-50/60 hover:bg-teal-50"
                      >
                        <Shield className="w-4 h-4" /> Admin Console
                      </Link>
                    )}
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  transparent ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(true)}
          className={`lg:hidden p-2 rounded-xl ${transparent ? 'text-white hover:bg-white/10' : 'text-slate-700 hover:bg-slate-100'}`}
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm">
          <div className="fixed inset-y-0 right-0 w-80 max-w-full bg-white shadow-2xl flex flex-col">
            <div className="p-5 flex items-center justify-between border-b border-slate-100">
              <span className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Compass className="w-5 h-5 text-teal-600" /> VOYAGER
              </span>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-xl text-sm font-semibold ${
                      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <>
                  <div className="my-2 border-t border-slate-100" />
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Dashboard
                  </Link>
                  <Link to="/dashboard/my-trips" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    My Bookings
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-semibold text-teal-700 bg-teal-50">
                      Admin Console
                    </Link>
                  )}
                </>
              )}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold"
                >
                  Logout ({user?.fullName?.split(' ')[0]})
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="text-center py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800">
                    Login
                  </Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="text-center py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
