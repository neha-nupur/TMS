import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, Compass, Heart, Settings, Home } from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();

    const menuItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' },
        { icon: <Map size={20} />, label: 'My Trips', path: '/dashboard/my-trips' },
        { icon: <Compass size={20} />, label: 'Explore Trips', path: '/trips' },
        { icon: <Heart size={20} />, label: 'Wishlist', path: '/dashboard/wishlist' },
        { icon: <Settings size={20} />, label: 'Settings', path: '/dashboard/settings' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-100 flex flex-col z-50">
            {/* Brand Logo Area — clickable → Home */}
            <div className="p-8 pb-12 cursor-pointer" onClick={() => navigate('/')}>
                <h2 className="text-2xl font-black text-[#0A66C2] tracking-tighter uppercase italic">
                    Voyager
                </h2>
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1">Digital Concierge</p>
            </div>

            {/* Quick Links Row */}
            <div className="px-6 pb-4 flex gap-2">
                <button onClick={() => navigate('/')} className="flex-1 text-[9px] font-black uppercase tracking-widest bg-gray-50 hover:bg-blue-50 hover:text-[#0A66C2] text-gray-400 py-2 rounded-xl transition-all flex items-center justify-center gap-1">
                    <Home size={12} /> Home
                </button>
                <button onClick={() => navigate('/trips')} className="flex-1 text-[9px] font-black uppercase tracking-widest bg-gray-50 hover:bg-blue-50 hover:text-[#0A66C2] text-gray-400 py-2 rounded-xl transition-all flex items-center justify-center gap-1">
                    <Compass size={12} /> Trips
                </button>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 px-4 space-y-1">
                {menuItems.map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        end={item.path === '/dashboard'}
                        className={({ isActive }) =>
                            `flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 group relative ${
                                isActive
                                ? 'bg-blue-50 text-[#0A66C2] shadow-sm shadow-blue-100/50'
                                : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 w-1.5 h-8 bg-[#0A66C2] rounded-r-full" />
                                )}
                                <span className="transition-transform group-hover:scale-110">{item.icon}</span>
                                <span className="text-[13px] font-black uppercase tracking-wider">{item.label}</span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User hint at bottom — no logout duplicate */}
            <div className="p-8 border-t border-gray-50">
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-300 text-center">Logout via top-right button</p>
            </div>
        </aside>
    );
};

export default Sidebar;
