import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User, Mail, Phone, Globe, Shield, Bell,
    LogOut, ChevronRight, Check, Pencil, X,
    Lock, IndianRupee, Moon, Sun
} from 'lucide-react';

const Settings = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('loggedInUser')) || {
        fullName: 'Traveller',
        email: 'traveller@example.com',
        userId: 1
    };

    const [displayName, setDisplayName] = useState(user.fullName || '');
    const [editingName, setEditingName] = useState(false);
    const [savedName, setSavedName] = useState(false);

    const [prefs, setPrefs] = useState({
        emailNotifs: true,
        smsNotifs: false,
        darkMode: false,
        currency: 'INR',
        language: 'English'
    });

    const handleSaveName = () => {
        const updated = { ...user, fullName: displayName };
        localStorage.setItem('loggedInUser', JSON.stringify(updated));
        setEditingName(false);
        setSavedName(true);
        setTimeout(() => setSavedName(false), 2500);
    };

    const handleLogout = () => {
        localStorage.removeItem('loggedInUser');
        navigate('/login');
    };

    const Toggle = ({ value, onChange }) => (
        <button
            onClick={() => onChange(!value)}
            className={`relative w-12 h-6 rounded-full transition-all duration-300 ${value ? 'bg-[#0A66C2]' : 'bg-gray-200'}`}
        >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300 ${value ? 'left-7' : 'left-1'}`} />
        </button>
    );

    const SectionCard = ({ title, icon, children }) => (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-10 py-7 border-b border-gray-50 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center text-[#0A66C2]">
                    {icon}
                </div>
                <h2 className="text-lg font-black text-gray-900 tracking-tight">{title}</h2>
            </div>
            <div className="px-10 py-8 space-y-6">{children}</div>
        </div>
    );

    const InfoRow = ({ label, value, icon }) => (
        <div className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-3">
                <span className="text-gray-300">{icon}</span>
                <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
                    <p className="text-sm font-bold text-gray-900">{value || '—'}</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8 pb-10 max-w-3xl">
            {/* Page Header */}
            <div>
                <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
                    Account <span className="text-[#0A66C2] italic">Settings</span>
                </h1>
                <p className="text-gray-400 font-medium text-lg">
                    Manage your profile, preferences, and account security.
                </p>
            </div>

            {/* Profile Card */}
            <div className="bg-gradient-to-br from-[#0A66C2] to-[#004182] rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-blue-200">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[4rem] -translate-y-10 translate-x-10" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-[3rem] translate-y-10 -translate-x-10" />
                <div className="relative z-10 flex items-center gap-8">
                    <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center shadow-xl text-4xl font-black">
                        {(user.fullName || 'T')[0].toUpperCase()}
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50 mb-1">Elite Voyager Member</p>
                        <h2 className="text-3xl font-black tracking-tight">{user.fullName}</h2>
                        <p className="text-blue-200 text-sm font-semibold mt-1">{user.email}</p>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-50 mb-1">Member ID</p>
                        <p className="text-xl font-black font-mono opacity-80">VGR-{String(user.userId || 1).padStart(4, '0')}</p>
                    </div>
                </div>
            </div>

            {/* Profile Info */}
            <SectionCard title="Profile Information" icon={<User className="w-5 h-5" />}>
                {/* Display Name with edit */}
                <div className="flex items-center justify-between py-4 border-b border-gray-50">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <User className="w-5 h-5 text-gray-300 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Display Name</p>
                            {editingName ? (
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        value={displayName}
                                        onChange={e => setDisplayName(e.target.value)}
                                        className="flex-1 border-2 border-[#0A66C2] rounded-2xl px-4 py-2 text-sm font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleSaveName}
                                        className="w-9 h-9 bg-[#0A66C2] text-white rounded-xl flex items-center justify-center hover:bg-[#004182] transition-all"
                                    >
                                        <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => { setEditingName(false); setDisplayName(user.fullName); }}
                                        className="w-9 h-9 bg-gray-100 text-gray-500 rounded-xl flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <p className="text-sm font-bold text-gray-900 flex items-center gap-3">
                                    {displayName}
                                    {savedName && (
                                        <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg flex items-center gap-1">
                                            <Check className="w-3 h-3" /> Saved
                                        </span>
                                    )}
                                </p>
                            )}
                        </div>
                    </div>
                    {!editingName && (
                        <button
                            onClick={() => setEditingName(true)}
                            className="w-9 h-9 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center hover:bg-blue-50 hover:text-[#0A66C2] transition-all flex-shrink-0"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                <InfoRow label="Email Address" value={user.email} icon={<Mail className="w-5 h-5" />} />
                <InfoRow label="Phone" value={user.phone || 'Not provided'} icon={<Phone className="w-5 h-5" />} />
                <InfoRow label="Account Type" value="Elite Voyager" icon={<Globe className="w-5 h-5" />} />
                <InfoRow label="User ID" value={`VGR-${String(user.userId || 1).padStart(4, '0')}`} icon={<Shield className="w-5 h-5" />} />
            </SectionCard>

            {/* Preferences */}
            <SectionCard title="Preferences" icon={<Bell className="w-5 h-5" />}>
                <div className="space-y-0">
                    {[
                        {
                            label: 'Email Notifications',
                            desc: 'Receive booking confirmations and travel updates via email',
                            key: 'emailNotifs'
                        },
                        {
                            label: 'SMS Notifications',
                            desc: 'Get real-time alerts on your phone number',
                            key: 'smsNotifs'
                        },
                        {
                            label: 'Dark Mode',
                            desc: 'Switch to a darker theme for night-time browsing',
                            key: 'darkMode',
                            icon: prefs.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />
                        },
                    ].map(pref => (
                        <div key={pref.key} className="flex items-center justify-between py-5 border-b border-gray-50 last:border-0">
                            <div>
                                <p className="text-sm font-black text-gray-900 mb-0.5 flex items-center gap-2">
                                    {pref.icon} {pref.label}
                                </p>
                                <p className="text-xs text-gray-400 font-medium max-w-xs">{pref.desc}</p>
                            </div>
                            <Toggle
                                value={prefs[pref.key]}
                                onChange={(val) => setPrefs(prev => ({ ...prev, [pref.key]: val }))}
                            />
                        </div>
                    ))}

                    {/* Currency Selector */}
                    <div className="flex items-center justify-between py-5 border-b border-gray-50">
                        <div>
                            <p className="text-sm font-black text-gray-900 mb-0.5 flex items-center gap-2">
                                <IndianRupee className="w-4 h-4" /> Display Currency
                            </p>
                            <p className="text-xs text-gray-400 font-medium">Choose your preferred currency for price display</p>
                        </div>
                        <select
                            value={prefs.currency}
                            onChange={e => setPrefs(prev => ({ ...prev, currency: e.target.value }))}
                            className="border-2 border-gray-100 rounded-2xl px-4 py-2 text-sm font-bold text-gray-700 focus:outline-none focus:border-[#0A66C2] bg-gray-50 cursor-pointer"
                        >
                            <option>INR</option>
                            <option>USD</option>
                            <option>EUR</option>
                            <option>GBP</option>
                        </select>
                    </div>

                    {/* Language Selector */}
                    <div className="flex items-center justify-between py-5">
                        <div>
                            <p className="text-sm font-black text-gray-900 mb-0.5 flex items-center gap-2">
                                <Globe className="w-4 h-4" /> Language
                            </p>
                            <p className="text-xs text-gray-400 font-medium">Choose your preferred language</p>
                        </div>
                        <select
                            value={prefs.language}
                            onChange={e => setPrefs(prev => ({ ...prev, language: e.target.value }))}
                            className="border-2 border-gray-100 rounded-2xl px-4 py-2 text-sm font-bold text-gray-700 focus:outline-none focus:border-[#0A66C2] bg-gray-50 cursor-pointer"
                        >
                            <option>English</option>
                            <option>Hindi</option>
                            <option>Marathi</option>
                            <option>Tamil</option>
                        </select>
                    </div>
                </div>
            </SectionCard>

            {/* Security */}
            <SectionCard title="Security" icon={<Lock className="w-5 h-5" />}>
                <button className="w-full flex items-center justify-between py-4 text-sm font-bold text-gray-700 hover:text-[#0A66C2] group transition-colors">
                    <span className="flex items-center gap-3">
                        <Lock className="w-4 h-4 text-gray-300 group-hover:text-[#0A66C2] transition-colors" />
                        Change Password
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0A66C2] group-hover:translate-x-1 transition-all" />
                </button>
                <button className="w-full flex items-center justify-between py-4 text-sm font-bold text-gray-700 hover:text-[#0A66C2] group transition-colors border-t border-gray-50">
                    <span className="flex items-center gap-3">
                        <Shield className="w-4 h-4 text-gray-300 group-hover:text-[#0A66C2] transition-colors" />
                        Two-Factor Authentication
                        <span className="text-[9px] font-black text-amber-600 bg-amber-50 px-2 py-1 rounded-lg uppercase tracking-widest">Coming Soon</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0A66C2] group-hover:translate-x-1 transition-all" />
                </button>
            </SectionCard>

            {/* Danger Zone */}
            <div className="bg-red-50/50 border border-red-100 rounded-[2.5rem] overflow-hidden">
                <div className="px-10 py-7 border-b border-red-100">
                    <h2 className="text-lg font-black text-red-600 tracking-tight">Danger Zone</h2>
                </div>
                <div className="px-10 py-8 space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-black text-gray-900 mb-0.5">Sign Out</p>
                            <p className="text-xs text-gray-400 font-medium">You will be redirected to the login page.</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 bg-white border-2 border-red-200 text-red-500 hover:bg-red-500 hover:text-white px-6 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-sm"
                        >
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
