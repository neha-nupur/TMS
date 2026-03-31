import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, Calendar, Users, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { createUser } from '../services/api';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        age: '',
        gender: ''
    });
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // Send real registration to the backend — gets a real DB userId back
            const payload = {
                fullName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                age: parseInt(formData.age),
                gender: formData.gender
            };

            const createdUser = await createUser(payload);

            // Merge with password for local login matching later
            const userData = {
                ...createdUser,
                password: formData.password
            };

            // Save to localStorage for login matching
            localStorage.setItem('registeredUser', JSON.stringify(userData));

            setIsSuccess(true);
            setTimeout(() => navigate('/login'), 2000);

        } catch (err) {
            console.error('Registration failed:', err.response?.data || err);
            setError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : 'Registration failed. Please check your details and try again.')
            );
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white px-6">
                <div className="text-center animate-in fade-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-blue-100">
                        <CheckCircle2 className="w-12 h-12 text-[#0A66C2]" />
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">Account Created!</h2>
                    <p className="text-gray-500 font-medium">Welcome to the Voyager family. Redirecting to login...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center pt-24 pb-12 px-6 font-inter">
            <div className="max-w-xl w-full">
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tighter uppercase italic">
                        Join <span className="text-[#0A66C2]">Voyager</span>
                    </h1>
                    <p className="text-gray-400 font-medium tracking-wide uppercase text-[10px]">Start your curated journey across the globe</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Full Name & Email Group */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="text" 
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required 
                                    placeholder="Alex Rivera"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>

                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="email" 
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required 
                                    placeholder="alex@voyager.com"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Password & Phone Group */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Secure Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="password" 
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required 
                                    placeholder="••••••••"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>

                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="tel" 
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required 
                                    placeholder="+91 98765 43210"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Age & Gender Group */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Your Age</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="number" 
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    required 
                                    placeholder="24"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>

                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Gender Profile</label>
                            <div className="relative">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <select 
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    required 
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all appearance-none cursor-pointer"
                                >
                                    <option value="" disabled>Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 p-4 rounded-2xl flex items-center space-x-3 border border-red-100 animate-in fade-in slide-in-from-top-2 duration-300">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                            <p className="text-[11px] font-bold text-red-600 uppercase tracking-tight">{error}</p>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="group relative w-full flex items-center justify-center py-5 px-4 border border-transparent text-xs font-black rounded-2xl text-white bg-[#0A66C2] hover:bg-[#004182] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0A66C2] transition-all shadow-xl shadow-blue-100/50 uppercase tracking-[0.3em] overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        <span className="relative z-10 flex items-center">
                            {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating Account...</> : <>Initialize Membership <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-1 transition-transform" /></>}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0A66C2] to-blue-400 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                    </button>

                    <div className="text-center mt-8 pt-6 border-t border-gray-50">
                        <p className="text-[11px] text-gray-400 font-bold tracking-normal uppercase">
                            Already a Voyager member? 
                            <Link to="/login" className="text-[#0A66C2] hover:text-blue-700 ml-2 font-black transition-colors underline underline-offset-4 decoration-2">Sign in here</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;
