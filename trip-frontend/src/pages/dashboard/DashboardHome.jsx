import React, { useEffect, useState } from 'react';
import { Map, Compass, Heart, Star, Sparkles, Navigation, CheckCircle2, Globe, Loader2, CreditCard, Wallet, Building2, AlertCircle, MapPin, UtensilsCrossed, Flag, BedDouble, IndianRupee, ChevronDown, ChevronUp, RefreshCw, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchBookingsByUserId, createPayment, updateBooking } from '../../services/api';

const DashboardHome = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('loggedInUser')) || { fullName: 'Alex Rivera', userId: 1 };

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Read localStorage customizations saved from TripDetail
    const [storedHotel] = useState(() => {
        try { return JSON.parse(localStorage.getItem('selectedHotel')); } catch { return null; }
    });
    const [storedFood] = useState(() => {
        try { return JSON.parse(localStorage.getItem('selectedFoodItems')) || []; } catch { return []; }
    });
    const [storedActivities] = useState(() => {
        try { return JSON.parse(localStorage.getItem('selectedActivities')) || []; } catch { return []; }
    });
    const pendingBookingId = localStorage.getItem('pendingBookingId');

    // Per-booking payment state: { method, upiId, processing, error, expanded }
    const [paymentStates, setPaymentStates] = useState({});

    const getSafeUserId = () => {
        const rawId = parseInt(user.userId);
        return (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
    };

    const loadBookings = async () => {
        try {
            setLoading(true);
            const data = await fetchBookingsByUserId(getSafeUserId());
            setBookings(data);
        } catch (err) {
            console.error('Failed to fetch user bookings:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBookings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const getPS = (bookingId) => paymentStates[bookingId] || { method: 'upi', upiId: '', processing: false, error: null, expanded: false };
    const setPS = (bookingId, fields) => setPaymentStates(prev => ({ ...prev, [bookingId]: { ...getPS(bookingId), ...fields } }));

    // ── Grand Total Calculation ──
    // For the freshly-booked (PENDING) booking from this session, merge localStorage extras.
    // For past confirmed bookings, only count the trip base price.
    const computeTotal = (booking) => {
        const basePrice = booking.trip?.price || 0;
        const isPendingSession = booking.bookingStatus === 'PENDING' && String(booking.bookingId) === String(pendingBookingId);
        if (!isPendingSession) return basePrice;
        const hotelCost = storedHotel ? (storedHotel.totalHotelCost || 0) : 0;
        const foodCost = storedFood.reduce((s, f) => s + (f.cost || 0), 0);
        const actCost = storedActivities.reduce((s, a) => s + (a.costs || 0), 0);
        return basePrice + hotelCost + foodCost + actCost;
    };

    const handleCompletePayment = async (booking) => {
        const ps = getPS(booking.bookingId);
        setPS(booking.bookingId, { processing: true, error: null });
        try {
            const totalAmount = computeTotal(booking);
            await createPayment({
                trip: { tripId: booking.trip.tripId },
                paymentMethod: ps.method.toUpperCase(),
                paymentStatus: 'SUCCESS',
                paymentDate: new Date().toISOString().split('T')[0],
                amount: totalAmount,
                refund: 0
            });
            await updateBooking(booking.bookingId, { bookingStatus: 'CONFIRMED' });

            // Clear session customizations
            localStorage.removeItem('selectedHotel');
            localStorage.removeItem('selectedFoodItems');
            localStorage.removeItem('selectedActivities');
            localStorage.removeItem('pendingBookingId');

            setPS(booking.bookingId, { processing: false, expanded: false });
            await loadBookings();
        } catch (err) {
            console.error('Payment failed:', err.response?.data || err);
            setPS(booking.bookingId, {
                processing: false,
                error: err.response?.data?.message || 'Payment could not be processed. Please retry.'
            });
        }
    };

    const stats = [
        { label: 'Total Trips Booked', value: bookings.length, icon: <Globe className="text-[#0A66C2]" />, color: 'bg-blue-50', text: 'GLOBAL REACH' },
        { label: 'Confirmed Trips', value: bookings.filter(b => b.bookingStatus === 'CONFIRMED').length, icon: <Navigation className="text-amber-600" />, color: 'bg-amber-50', text: 'CONFIRMED' },
        { label: 'Pending Payment', value: bookings.filter(b => b.bookingStatus === 'PENDING').length, icon: <CreditCard className="text-purple-500" />, color: 'bg-purple-50', text: 'AWAITING' },
    ];

    const StatusBadge = ({ status }) => (
        <span className={`inline-flex items-center gap-1.5 text-[9px] font-black uppercase px-3 py-1.5 rounded-full ${
            status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
        }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status === 'CONFIRMED' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
            {status === 'CONFIRMED' ? 'Confirmed' : 'Pending Payment'}
        </span>
    );

    return (
        <div className="space-y-10 pb-10 font-inter">
            {/* Welcome Hero */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
                        Welcome, <span className="text-[#0A66C2] italic">{user.fullName?.split(' ')[0]}</span>
                    </h1>
                    <p className="text-gray-400 font-medium text-lg leading-relaxed max-w-2xl">
                        Review your bookings, complete pending payments, and plan your next adventure.
                    </p>
                </div>
                <button
                    onClick={() => navigate('/trips')}
                    className="bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-4 rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-100 flex items-center group"
                >
                    <Navigation className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform" />
                    Plan New Trip
                </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden">
                        <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>{stat.icon}</div>
                        <div className="absolute top-6 right-8 text-[9px] font-black text-gray-200 tracking-widest uppercase">{stat.text}</div>
                        <h3 className="text-4xl font-black text-gray-900 mb-1">{stat.value}</h3>
                        <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* ── MY BOOKINGS (Main Section) ── */}
            <div>
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">My Bookings</h2>
                        <p className="text-sm text-gray-400 font-medium mt-1">Review, pay, and manage all your travel bookings</p>
                    </div>
                    <button onClick={loadBookings} className="flex items-center gap-2 text-[10px] font-black text-[#0A66C2] uppercase tracking-widest hover:underline">
                        <RefreshCw size={12} /> Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
                        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Syncing your bookings...</p>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border border-dashed border-gray-200 text-center px-6">
                        <Map className="w-14 h-14 text-gray-200 mb-4" />
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">No Bookings Yet</h3>
                        <p className="text-gray-400 text-sm mb-8 max-w-xs">Start exploring trips and customise your perfect getaway. Your bookings will appear here.</p>
                        <button onClick={() => navigate('/trips')} className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-colors shadow-lg shadow-blue-100">Explore Trips</button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking) => {
                            const ps = getPS(booking.bookingId);
                            const isPendingSession = booking.bookingStatus === 'PENDING' && String(booking.bookingId) === String(pendingBookingId);
                            const grandTotal = computeTotal(booking);
                            const isPending = booking.bookingStatus === 'PENDING';

                            return (
                                <div key={booking.bookingId} className={`bg-white rounded-[2.5rem] overflow-hidden shadow-sm transition-all duration-300 border ${isPending ? 'border-amber-200' : 'border-emerald-100'}`}>

                                    {/* ── CARD HEADER ── */}
                                    <div className="p-8">
                                        <div className="flex items-start justify-between gap-4 mb-6">
                                            <div className="flex items-center gap-5 flex-1 min-w-0">
                                                <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md flex-shrink-0 bg-gradient-to-br from-blue-100 to-blue-50">
                                                    <img
                                                        src={booking.trip?.image || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400'}
                                                        className="w-full h-full object-cover"
                                                        alt={booking.trip?.tripTitle}
                                                        onError={e => e.target.style.display = 'none'}
                                                    />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-3 mb-2">
                                                        <h3 className="text-xl font-black text-gray-900">{booking.trip?.tripTitle || 'Trip'}</h3>
                                                        <StatusBadge status={booking.bookingStatus} />
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 font-semibold">
                                                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" />{booking.trip?.destination || 'TBA'}</span>
                                                        {(booking.trip?.startDate || booking.trip?.endDate) && (
                                                            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-400" />{booking.trip?.startDate} → {booking.trip?.endDate}</span>
                                                        )}
                                                    </div>
                                                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mt-1.5">Booking #VGR-{booking.bookingId} · {booking.bookingDate}</p>
                                                </div>
                                            </div>

                                            {/* Total cost column */}
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Cost</p>
                                                <p className="text-2xl font-black text-gray-900 flex items-center justify-end">
                                                    <IndianRupee className="w-5 h-5" />{grandTotal.toLocaleString('en-IN')}
                                                </p>
                                                {isPendingSession && grandTotal > (booking.trip?.price || 0) && (
                                                    <p className="text-[9px] text-gray-400 font-medium mt-0.5">incl. hotel, food & activities</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* ── COST BREAKDOWN (for the session pending booking) ── */}
                                        {isPendingSession && (
                                            <div className="bg-gray-50 rounded-2xl p-5 mb-2 space-y-1.5">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-3">Cost Breakdown</p>
                                                <div className="flex justify-between text-xs font-semibold text-gray-700">
                                                    <span>✈️ Base Trip</span>
                                                    <span className="font-black">₹{(booking.trip?.price || 0).toLocaleString('en-IN')}</span>
                                                </div>

                                                {/* Hotel */}
                                                {storedHotel ? (
                                                    <div className="flex justify-between text-xs font-semibold text-blue-700">
                                                        <span>🏨 {storedHotel.hotelName} · {storedHotel.city}</span>
                                                        <span className="font-black">+₹{(storedHotel.totalHotelCost || 0).toLocaleString('en-IN')}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex justify-between text-xs text-gray-400">
                                                        <span>🏨 Hotel</span><span>Not selected</span>
                                                    </div>
                                                )}

                                                {/* Food Items */}
                                                {storedFood.length > 0 ? storedFood.map(f => (
                                                    <div key={f.foodId} className="flex justify-between text-xs font-semibold text-orange-700">
                                                        <span>🍽 {f.restaurantName} ({f.foodType})</span>
                                                        <span className="font-black">+₹{(f.cost || 0).toLocaleString('en-IN')}</span>
                                                    </div>
                                                )) : (
                                                    <div className="flex justify-between text-xs text-gray-400">
                                                        <span>🍽 Food</span><span>Not selected</span>
                                                    </div>
                                                )}

                                                {/* Activities */}
                                                {storedActivities.length > 0 ? storedActivities.map(a => (
                                                    <div key={a.activityId} className="flex justify-between text-xs font-semibold text-indigo-700">
                                                        <span>🏔 {a.activityName} ({a.durationHours} hrs)</span>
                                                        <span className="font-black">+₹{(a.costs || 0).toLocaleString('en-IN')}</span>
                                                    </div>
                                                )) : (
                                                    <div className="flex justify-between text-xs text-gray-400">
                                                        <span>🏔 Activities</span><span>Not selected</span>
                                                    </div>
                                                )}

                                                {/* Total row */}
                                                <div className="flex justify-between text-sm font-black text-gray-900 border-t border-gray-200 pt-2 mt-2">
                                                    <span>Grand Total</span>
                                                    <span className="text-[#0A66C2]">₹{grandTotal.toLocaleString('en-IN')}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* ── PAYMENT SECTION (PENDING ONLY) ── */}
                                    {isPending && (
                                        <div className="border-t border-amber-100 bg-gradient-to-b from-amber-50/50 to-white">
                                            {/* Toggle Header */}
                                            <button
                                                onClick={() => setPS(booking.bookingId, { expanded: !ps.expanded })}
                                                className="w-full flex items-center justify-between px-8 py-5 text-sm font-black text-amber-700 hover:bg-amber-50/50 transition-colors"
                                            >
                                                <span className="flex items-center gap-2.5">
                                                    <span className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center">
                                                        <CreditCard className="w-4 h-4 text-amber-600" />
                                                    </span>
                                                    Complete Payment · <span className="text-gray-900">₹{grandTotal.toLocaleString('en-IN')}</span>
                                                </span>
                                                <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors ${ps.expanded ? 'text-amber-600' : 'text-gray-400'}`}>
                                                    {ps.expanded ? 'Hide' : 'Pay Now'}
                                                    {ps.expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                </div>
                                            </button>

                                            {/* Expanded Payment Form */}
                                            {ps.expanded && (
                                                <div className="px-8 pb-8 space-y-5">
                                                    {/* Method Selector */}
                                                    <div>
                                                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3">Select Payment Method</p>
                                                        <div className="grid grid-cols-3 gap-3">
                                                            {[
                                                                { id: 'upi', label: 'UPI / QR', icon: <Wallet className="w-5 h-5" /> },
                                                                { id: 'card', label: 'Credit Card', icon: <CreditCard className="w-5 h-5" /> },
                                                                { id: 'bank', label: 'Net Banking', icon: <Building2 className="w-5 h-5" /> },
                                                            ].map(method => (
                                                                <button
                                                                    key={method.id}
                                                                    onClick={() => setPS(booking.bookingId, { method: method.id })}
                                                                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all font-bold text-xs ${
                                                                        ps.method === method.id
                                                                        ? 'border-[#0A66C2] bg-blue-50 text-[#0A66C2] shadow-md shadow-blue-100'
                                                                        : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'
                                                                    }`}
                                                                >
                                                                    {method.icon}
                                                                    <span className="text-[10px] font-black uppercase tracking-widest">{method.label}</span>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* UPI Method */}
                                                    {ps.method === 'upi' && (
                                                        <div className="space-y-4">
                                                            <div>
                                                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Enter UPI ID</p>
                                                                <input
                                                                    type="text"
                                                                    value={ps.upiId}
                                                                    onChange={e => setPS(booking.bookingId, { upiId: e.target.value })}
                                                                    placeholder="yourname@upi"
                                                                    className="w-full border-2 border-gray-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-gray-800 placeholder-gray-300 focus:outline-none focus:border-[#0A66C2] transition-colors"
                                                                />
                                                            </div>
                                                            {/* Demo QR Code */}
                                                            <div className="flex flex-col items-center bg-gray-50 rounded-2xl p-6 border border-gray-100">
                                                                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-4">Scan to Pay · Demo QR</p>
                                                                <div className="w-40 h-40 bg-white rounded-xl border-2 border-gray-200 p-3 shadow-sm flex flex-col gap-1">
                                                                    {/* QR rows — alternating block pattern */}
                                                                    {[
                                                                        [1,1,1,1,1,1,1,0,1,0,0,1,0,1,1,1,1,1,1,1],
                                                                        [1,0,0,0,0,0,1,0,0,1,1,0,0,1,0,0,0,0,0,1],
                                                                        [1,0,1,1,1,0,1,0,1,0,1,0,1,1,0,1,1,1,0,1],
                                                                        [1,0,1,1,1,0,1,0,0,1,0,1,0,1,0,1,1,1,0,1],
                                                                        [1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1,1,1,0,1],
                                                                        [1,0,0,0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,0,1],
                                                                        [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,1],
                                                                        [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0],
                                                                        [1,0,1,1,0,1,1,1,0,0,1,0,1,1,0,1,0,1,1,0],
                                                                        [0,1,0,0,1,0,0,0,1,0,0,1,0,0,1,0,1,0,0,1],
                                                                        [0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,1,0,1,0],
                                                                        [0,0,0,0,0,0,0,0,0,1,0,1,1,0,1,1,0,1,0,1],
                                                                        [1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,1,0,1,0],
                                                                        [1,0,0,0,0,0,1,0,0,1,1,1,0,1,0,0,0,1,0,1],
                                                                        [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,0,0,1,0],
                                                                        [1,0,1,1,1,0,1,0,0,1,0,1,0,1,0,0,1,1,0,1],
                                                                        [1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
                                                                        [1,0,0,0,0,0,1,0,0,1,0,1,0,1,0,1,0,1,0,1],
                                                                        [1,1,1,1,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0],
                                                                        [0,0,0,0,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1],
                                                                    ].map((row, ri) => (
                                                                        <div key={ri} className="flex gap-[1px] flex-1">
                                                                            {row.map((cell, ci) => (
                                                                                <div key={ci} className={`flex-1 rounded-[1px] ${cell ? 'bg-gray-900' : 'bg-white'}`} />
                                                                            ))}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                <p className="text-[10px] font-bold text-gray-500 mt-3">Open any UPI app & scan</p>
                                                                <p className="text-[9px] text-gray-400 italic">Demo QR — no real charge</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Card Method */}
                                                    {ps.method === 'card' && (
                                                        <div className="bg-gradient-to-r from-gray-800 to-[#0A66C2] rounded-2xl p-6 text-white">
                                                            <div className="flex justify-between items-start mb-8">
                                                                <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Voyager Card</p>
                                                                <CreditCard className="w-6 h-6 opacity-40" />
                                                            </div>
                                                            <p className="text-xl font-black tracking-[0.25em] mb-6">•••• •••• •••• ••••</p>
                                                            <div className="flex justify-between items-end">
                                                                <div>
                                                                    <p className="text-[8px] opacity-50 uppercase tracking-widest mb-1">Card Holder</p>
                                                                    <p className="text-sm font-black">{user.fullName}</p>
                                                                </div>
                                                                <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Demo Mode</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Net Banking */}
                                                    {ps.method === 'bank' && (
                                                        <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100 text-center">
                                                            <Building2 className="w-10 h-10 text-blue-300 mx-auto mb-3" />
                                                            <p className="text-sm font-black text-gray-700 mb-1">Net Banking (Demo)</p>
                                                            <p className="text-xs text-gray-400">Click "Complete Payment" to simulate bank transfer approval</p>
                                                        </div>
                                                    )}

                                                    {/* Error */}
                                                    {ps.error && (
                                                        <div className="flex items-start gap-3 bg-red-50 border border-red-100 px-5 py-4 rounded-2xl">
                                                            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                                                            <p className="text-xs font-bold text-red-600">{ps.error}</p>
                                                        </div>
                                                    )}

                                                    {/* Summary + Pay Button */}
                                                    <div className="bg-gray-900 rounded-2xl p-6 flex items-center justify-between">
                                                        <div>
                                                            <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Amount to Pay</p>
                                                            <p className="text-2xl font-black text-white flex items-center gap-0.5">
                                                                <IndianRupee className="w-5 h-5" />{grandTotal.toLocaleString('en-IN')}
                                                            </p>
                                                        </div>
                                                        <button
                                                            onClick={() => handleCompletePayment(booking)}
                                                            disabled={ps.processing}
                                                            className="bg-[#0A66C2] hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-black text-[11px] uppercase tracking-[0.15em] transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-blue-900/30"
                                                        >
                                                            {ps.processing
                                                                ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
                                                                : <><CheckCircle2 className="w-4 h-4" /> Complete Payment</>
                                                            }
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ── CONFIRMED FOOTER ── */}
                                    {!isPending && (
                                        <div className="border-t border-emerald-100 bg-emerald-50/40 px-8 py-4 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                                <p className="text-sm font-black text-emerald-700">Payment Complete · Trip Confirmed!</p>
                                            </div>
                                            <p className="text-[10px] font-bold text-gray-400">Booking #VGR-{booking.bookingId}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── Bottom Discovery Row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Featured Card */}
                <div className="lg:col-span-2 relative rounded-[3.5rem] h-[26rem] overflow-hidden group shadow-2xl shadow-blue-100/30 border border-gray-100">
                    <img src="https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=1200" className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110" alt="Featured Destination" />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 via-blue-900/40 to-transparent"></div>
                    <div className="absolute bottom-12 left-12 right-12 text-white">
                        <div className="inline-flex items-center space-x-2 bg-amber-500/90 backdrop-blur-md px-4 py-1.5 rounded-full mb-5 border border-white/20">
                            <Sparkles className="w-3.5 h-3.5 text-white" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Member Exclusive</span>
                        </div>
                        <h2 className="text-4xl font-black mb-3 leading-tight tracking-tight">Discover the Hidden<br />Bays of Amalfi Coast</h2>
                        <button onClick={() => navigate('/trips')} className="bg-white text-blue-900 px-8 py-4 rounded-[2rem] font-black text-[12px] uppercase tracking-widest transition-all hover:scale-105 shadow-2xl shadow-black/20">Explore Experience</button>
                    </div>
                </div>

                {/* Side Widgets */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-900 to-[#0A66C2] p-10 rounded-[3rem] shadow-2xl shadow-blue-200 text-center relative overflow-hidden group">
                        <Navigation className="w-20 h-20 text-white/10 absolute -top-4 -right-4 -rotate-12 group-hover:scale-125 transition-transform duration-1000" />
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mx-auto mb-6 border border-white/20">
                            <Compass className="w-8 h-8 text-white animate-pulse" />
                        </div>
                        <h4 className="text-2xl font-black text-white mb-4 leading-tight">Feeling Spontaneous?</h4>
                        <p className="text-blue-100/70 text-xs font-medium mb-8 leading-relaxed italic">Let our AI concierge craft a custom 48-hour getaway based on your travel DNA.</p>
                        <button onClick={() => navigate('/trips')} className="w-full bg-white text-blue-900 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-lg hover:shadow-blue-900/30 transition-all hover:scale-105">Explore New Trips</button>
                    </div>

                    {/* Rewards */}
                    <div className="bg-amber-100/30 border border-amber-100 p-8 rounded-3xl flex items-center justify-between group">
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-amber-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-amber-200">
                                <Star size={20} className="fill-current" />
                            </div>
                            <div>
                                <h5 className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1 leading-none">REWARDS TIER</h5>
                                <p className="text-sm font-black text-gray-900 leading-none tracking-tight">{bookings.filter(b => b.bookingStatus === 'CONFIRMED').length * 940} Voyager Points</p>
                            </div>
                        </div>
                        <div className="w-12 h-1.5 bg-amber-200 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 w-[70%] rounded-full group-hover:w-full transition-all duration-1000"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
