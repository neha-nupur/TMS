import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import axios from 'axios';

const Contact = () => {
  const [formData, setFormData] = useState({ fullName: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errMsg, setErrMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrMsg('');
    try {
        await axios.post('http://localhost:8080/api/contact', formData);
        setStatus('success');
        setTimeout(() => {
            setStatus('idle');
            setFormData({ fullName: '', email: '', message: '' });
        }, 3000);
    } catch (err) {
        setStatus('error');
        setErrMsg(err.response?.data?.message || 'Failed to send message.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 font-outfit">
      <div className="max-w-5xl mx-auto px-6 md:px-12">
        
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#0A66C2] mb-4">Get in Touch</p>
          <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-4 tracking-tight">Contact Voyager</h1>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">Have questions about a trip or need help with a booking? Our concierge team is ready to assist you right now.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 bg-white rounded-3xl border border-gray-100 shadow-sm p-4 md:p-12 overflow-hidden relative">
          
          {/* Contact Info (Left Side) */}
          <div className="md:col-span-5 bg-gray-900 text-white rounded-3xl p-10 relative overflow-hidden flex flex-col h-full">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[3rem] pointer-events-none -mr-20 -mt-20"></div>
            
            <h2 className="text-2xl font-black mb-8 relative z-10">Contact Information</h2>
            
            <div className="space-y-8 relative z-10 flex-1">
              <div className="flex items-start">
                <Mail className="w-5 h-5 text-[#0A66C2] mr-4 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Email Us</p>
                  <p className="text-base font-bold text-white">support@voyager.com</p>
                </div>
              </div>
              <div className="flex items-start">
                <Phone className="w-5 h-5 text-[#0A66C2] mr-4 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Call Us</p>
                  <p className="text-base font-bold text-white">+91 98765 43210</p>
                </div>
              </div>
              <div className="flex items-start">
                <MapPin className="w-5 h-5 text-[#0A66C2] mr-4 mt-1" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Location</p>
                  <p className="text-base font-bold text-white leading-relaxed">
                    Voyager HQ, Tech Park<br />
                    Bangalore, India 560100
                  </p>
                </div>
              </div>
            </div>

            {/* Simple Map UI block (Placeholder) */}
            <div className="h-32 bg-gray-800 rounded-2xl relative overflow-hidden mt-10 z-10 flex items-center justify-center opacity-80 mix-blend-luminosity">
                <MapPin className="w-8 h-8 text-white/50" />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#0A66C2]/20 to-transparent"></div>
            </div>
          </div>

          {/* Form (Right Side) */}
          <div className="md:col-span-7 p-4 md:p-8 flex flex-col justify-center">
            {status === 'success' ? (
                <div className="bg-green-50 border border-green-100 rounded-2xl p-8 text-center animate-pulse">
                    <span className="text-4xl block mb-4">✨</span>
                    <h3 className="text-xl font-black text-green-900 mb-2">Message Sent!</h3>
                    <p className="text-green-700 text-sm font-medium">Our trip concierge has received your request and will respond shortly.</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
                    <input 
                    type="text" 
                    required 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    placeholder="E.g. Aditi Sharma"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm font-bold text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#0A66C2] focus:border-transparent transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
                    <input 
                    type="email" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="aditi@example.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm font-bold text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#0A66C2] focus:border-transparent transition-all" 
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Your Message</label>
                    <textarea 
                    required 
                    rows="4"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    placeholder="How can we assist you with your booking?"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm font-bold text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#0A66C2] focus:border-transparent transition-all resize-none" 
                    ></textarea>
                </div>
                {status === 'error' && <p className="text-red-500 text-xs font-bold">{errMsg}</p>}
                <button 
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-[#0A66C2] text-white rounded-xl px-8 py-5 text-sm font-black uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-200 hover:shadow-blue-300 transition-all flex items-center justify-center group active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {status === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : <span className="flex items-center">Send Message <Send className="w-4 h-4 ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></span>}
                </button>
                </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;
