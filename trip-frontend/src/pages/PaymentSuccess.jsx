import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Ticket, LayoutDashboard, MapPin, Calendar, IndianRupee, Download, Share2, Sparkles } from 'lucide-react';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Pull data from navigation state or localStorage
    const bookingId = location.state?.bookingId || localStorage.getItem('pendingBookingId') || 'VGR-XXXX';
    const trip = location.state?.trip || JSON.parse(localStorage.getItem('selectedTrip') || '{}');
    const amount = location.state?.amount || 0;

    const [show, setShow] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setShow(true), 100);
        // Clear pending booking after success
        localStorage.removeItem('pendingBookingId');
        return () => clearTimeout(t);
    }, []);

    const formattedBookingId = `VGR-${String(bookingId).padStart(4, '0')}`;
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    const RECOMMEND = [
        { label: 'Vineyard Private Tour', img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=300', type: 'Local Tour' },
        { label: 'Ancient Amalfi Walk', img: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=300', type: 'Cultural' },
        { label: 'Aegean Stone Massage', img: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=300', type: 'Wellness' },
        { label: 'GR Sunset Dinner', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=300', type: 'Dining' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 font-outfit">
            {/* Animated Success Header */}
            <div className={`bg-white border-b border-gray-100 transition-all duration-700 ${show ? 'opacity-100' : 'opacity-0'}`}>
                <div className="max-w-3xl mx-auto px-6 py-16 text-center">
                    {/* Success Icon with animation */}
                    <div className={`relative inline-flex items-center justify-center mb-6 transition-all duration-700 ${show ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`}>
                        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center animate-pulse">
                            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center shadow-xl shadow-emerald-200">
                                <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
                            </div>
                        </div>
                        {/* Sparkle effects */}
                        {['top-0 right-0', 'bottom-0 left-0', 'top-0 left-2', 'bottom-2 right-0'].map((pos, i) => (
                            <Sparkles key={i} className={`absolute ${pos} w-5 h-5 text-amber-400 animate-bounce`}
                                style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                    </div>

                    <h1 className="text-4xl font-black text-gray-900 mb-3">Payment Successful!</h1>
                    <p className="text-gray-500 text-lg font-medium mb-8">
                        Your adventure with Voyager is confirmed. Get ready to explore!
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={() => navigate(`/ticket/${bookingId}`, { state: { trip, amount, bookingId } })}
                            className="flex items-center gap-2 bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-xl shadow-blue-100"
                        >
                            <Ticket className="w-4 h-4" /> View Ticket
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all"
                        >
                            <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
                        </button>
                    </div>
                </div>
            </div>

            {/* Booking Details */}
            <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
                {/* Info Card */}
                <div className={`bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 transition-all duration-700 delay-200 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                        {[
                            { label: 'Booking ID', value: formattedBookingId },
                            { label: 'Status', value: 'Confirmed', valueClass: 'text-emerald-600' },
                            { label: 'Transaction Date', value: today },
                            { label: 'Total Paid', value: amount ? `₹${parseFloat(amount).toLocaleString('en-IN')}` : '—' },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
                                <p className={`text-sm font-black text-gray-900 ${item.valueClass || ''}`}>{item.value}</p>
                            </div>
                        ))}
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Trip Summary</p>
                        <p className="text-sm font-bold text-gray-800">
                            {trip?.tripTitle || 'Your Curated Journey'} — {trip?.destination || 'Destination TBA'}
                        </p>
                    </div>
                </div>

                {/* E-Ticket Preview */}
                <div className={`bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm transition-all duration-700 delay-300 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    {/* Ticket Header */}
                    <div className="bg-gradient-to-r from-[#0A66C2] to-[#004182] p-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[4rem] -translate-y-16 translate-x-16" />
                        <div className="relative z-10 flex items-center justify-between">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-1">Voyager Digital E-Ticket</p>
                                <h2 className="text-2xl font-black tracking-tight">Boarding Pass</h2>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] opacity-50 uppercase tracking-widest mb-1">Class</p>
                                <p className="text-sm font-black">Boutique Executive</p>
                            </div>
                        </div>
                    </div>

                    {/* Ticket Body */}
                    <div className="p-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                            {[
                                { label: 'Passenger', value: JSON.parse(localStorage.getItem('loggedInUser') || '{}').fullName || 'Traveller', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
                                { label: 'Date', value: trip?.startDate || today, icon: <Calendar className="w-3.5 h-3.5" /> },
                                { label: 'Destination', value: trip?.destination || 'TBA', icon: <MapPin className="w-3.5 h-3.5" /> },
                                { label: 'Total Paid', value: amount ? `₹${parseFloat(amount).toLocaleString('en-IN')}` : '—', icon: <IndianRupee className="w-3.5 h-3.5" /> },
                            ].map((item, i) => (
                                <div key={i}>
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1 mb-1">
                                        {item.icon} {item.label}
                                    </p>
                                    <p className="text-sm font-black text-gray-900">{item.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Dashed Divider */}
                        <div className="border-t-2 border-dashed border-gray-100 my-6 relative">
                            <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-50 rounded-full border border-gray-100" />
                            <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-50 rounded-full border border-gray-100" />
                        </div>

                        {/* QR code placeholder */}
                        <div className="flex items-center justify-between">
                            <div className="text-center">
                                <div className="w-24 h-24 border-2 border-gray-200 rounded-xl p-2 grid grid-cols-5 grid-rows-5 gap-0.5 mb-2">
                                    {[...Array(25)].map((_, i) => (
                                        <div key={i} className={`rounded-[2px] ${[0,1,2,5,10,12,14,20,22,23,24,6,11,18].includes(i) ? 'bg-gray-900' : 'bg-transparent'}`} />
                                    ))}
                                </div>
                                <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Scan at Check-in</p>
                            </div>

                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={() => navigate(`/ticket/${bookingId}`, { state: { trip, amount, bookingId } })}
                                    className="flex items-center gap-2 bg-gray-900 hover:bg-[#0A66C2] text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                                >
                                    <Download className="w-3.5 h-3.5" /> Download PDF
                                </button>
                                <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">
                                    <Share2 className="w-3.5 h-3.5" /> Share Itinerary
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Explore More */}
                <div className={`transition-all duration-700 delay-400 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <h3 className="text-lg font-black text-gray-900 mb-5">Explore more experiences</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {RECOMMEND.map(r => (
                            <div key={r.label} className="bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group"
                                onClick={() => navigate('/activities')}>
                                <div className="h-28 overflow-hidden">
                                    <img src={r.img} alt={r.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                </div>
                                <div className="p-3">
                                    <p className="text-[9px] font-black text-[#0A66C2] uppercase tracking-widest mb-0.5">{r.type}</p>
                                    <p className="text-xs font-black text-gray-900 line-clamp-1">{r.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
