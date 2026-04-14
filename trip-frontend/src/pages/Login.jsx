import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

const Login = () => {
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCredentials({ ...credentials, [name]: value });
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            // First, try importing the API to check real backend users
            const { fetchUsers } = await import('../services/api');
            const users = await fetchUsers();
            
            // Check if the email exists in the real database
            const dbUser = users.find(u => u.email === credentials.email);
            
            if (dbUser) {
                // If the user exists in the database, log them in!
                // Since this is a prototype and the backend doesn't store passwords,
                // we simulate auth success if the email is found.
                localStorage.setItem('loggedInUser', JSON.stringify(dbUser));
                navigate('/dashboard');
                return;
            }
        } catch (err) {
            console.warn('Backend user check failed, falling back to local simulation:', err);
        }

        // Retrieve the simulated user from Signup sequence if DB check failed or no match
        const registeredUser = JSON.parse(localStorage.getItem('registeredUser'));
        
        if (registeredUser && credentials.email === registeredUser.email && credentials.password === registeredUser.password) {
            localStorage.setItem('loggedInUser', JSON.stringify(registeredUser));
            navigate('/dashboard');
        } else if (credentials.email === 'demo@voyager.com' && credentials.password === 'password') {
            const demoUser = {
                fullName: 'Alex Rivera',
                email: 'demo@voyager.com',
                phone: '+91 98765 43210',
                age: 28,
                gender: 'Male',
                userId: 1
            };
            localStorage.setItem('loggedInUser', JSON.stringify(demoUser));
            navigate('/dashboard');
        } else {
            setError('The credentials provided do not match our records.');
        }
    };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center pt-24 pb-12 px-6 font-inter">
            <div className="max-w-md w-full">
                <div className="text-center mb-12">
                    <h1 className="text-6xl font-black text-gray-900 mb-4 tracking-tighter uppercase italic">
                        <span className="text-[#0A66C2]">Voyager</span>
                    </h1>
                    <div className="inline-flex items-center space-x-2 bg-blue-50 px-4 py-1.5 rounded-full mb-6 border border-blue-100">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#0A66C2]">Secure Member Access</span>
                    </div>
                </div>

                <div className="bg-white p-2 rounded-[2.5rem]">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Email Member ID</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="email" 
                                    name="email"
                                    value={credentials.email}
                                    onChange={handleChange}
                                    required 
                                    placeholder="alex@voyager.com"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>

                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1 transition-colors group-focus-within:text-[#0A66C2]">Secure Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors group-focus-within:text-[#0A66C2]" />
                                <input 
                                    type="password" 
                                    name="password"
                                    value={credentials.password}
                                    onChange={handleChange}
                                    required 
                                    placeholder="••••••••"
                                    className="w-full bg-gray-50 border border-gray-100 px-12 py-4 rounded-2xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/10 focus:border-[#0A66C2] transition-all placeholder:text-gray-300" 
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 p-4 rounded-2xl flex items-center space-x-3 border border-red-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                <AlertCircle className="w-5 h-5 text-red-500" />
                                <p className="text-[11px] font-bold text-red-600 uppercase tracking-tight">{error}</p>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className="group relative w-full flex items-center justify-center py-5 px-4 border border-transparent text-xs font-black rounded-2xl text-white bg-gray-900 hover:bg-[#0A66C2] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0A66C2] transition-all shadow-xl shadow-gray-200 uppercase tracking-[0.3em] overflow-hidden"
                        >
                            <span className="relative z-10 flex items-center">
                                Authenticate Access <ArrowRight className="ml-3 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </button>

                        <div className="text-center mt-8 pt-6 border-t border-gray-50 flex flex-col gap-4">
                            <Link to="/signup" className="text-[10px] text-gray-400 font-black uppercase tracking-widest hover:text-[#0A66C2] transition-colors">
                                New Explorer? Create Membership
                            </Link>
                            <div className="bg-gray-50 p-4 rounded-2xl text-left border border-gray-100">
                                <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-2">Simulated Dev Access</p>
                                <p className="text-[11px] text-gray-500 font-medium">Use <span className="text-[#0A66C2] font-black">demo@voyager.com</span> / <span className="text-[#0A66C2] font-black">password</span> to bypass</p>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;
