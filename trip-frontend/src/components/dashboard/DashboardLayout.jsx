import React from 'react';
import Sidebar from './Sidebar';
import { Search, Bell, HelpCircle, LogOut, User as UserIcon, Home, Map, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DashboardLayout = ({ children }) => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('loggedInUser')) || { fullName: 'Alex Rivera' };

    const handleLogout = () => {
        localStorage.removeItem('loggedInUser');
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC]">
            <Sidebar />

            <div className="ml-64 flex flex-col h-screen overflow-y-auto">
                {/* Dashboard Header */}
                <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-10 sticky top-0 z-40 backdrop-blur-md bg-white/80">
                    <div className="flex-1 max-w-xl">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#0A66C2] transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Search itineraries..." 
                                className="w-full bg-gray-50 border border-transparent rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:bg-white focus:border-blue-100 focus:ring-4 focus:ring-blue-50/50 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-6">
                        {/* Quick Nav Buttons */}
                        <div className="hidden md:flex items-center gap-1">
                            <button onClick={() => navigate('/')} className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#0A66C2] hover:bg-blue-50 rounded-xl transition-all">
                                <Home size={14} /> Home
                            </button>
                            <button onClick={() => navigate('/trips')} className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#0A66C2] hover:bg-blue-50 rounded-xl transition-all">
                                <Map size={14} /> Trips
                            </button>
                            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-[#0A66C2] bg-blue-50 rounded-xl">
                                <LayoutDashboard size={14} /> Dashboard
                            </button>
                        </div>

                        <div className="h-8 w-px bg-gray-100"></div>
                        <button className="p-2 text-gray-400 hover:text-[#0A66C2] hover:bg-blue-50 rounded-xl transition-all"><Bell size={20} /></button>
                        <button className="p-2 text-gray-400 hover:text-[#0A66C2] hover:bg-blue-50 rounded-xl transition-all"><HelpCircle size={20} /></button>
                        
                        <div className="h-8 w-px bg-gray-100"></div>

                        {/* User Profile Hook */}
                        <div className="flex items-center space-x-4 pl-2">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-black text-gray-900 tracking-tight">{user.fullName}</p>
                                <p className="text-[10px] font-black text-[#0A66C2] uppercase tracking-[0.2em] opacity-70">Elite Voyager</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm relative overflow-hidden group hover:scale-105 transition-transform duration-300">
                                <UserIcon size={20} className="relative z-10" />
                                <div className="absolute inset-0 bg-blue-600/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full"></div>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="ml-2 flex items-center gap-1.5 text-[11px] font-black text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors"
                            >
                                <LogOut size={14} /> Logout
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main Content Render */}
                <main className="p-10 flex-1">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
