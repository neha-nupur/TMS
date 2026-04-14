import React, { useEffect, useState } from 'react';
import { Map, Compass, Heart, Star, Sparkles, Navigation, CheckCircle2, Globe, Loader2, CreditCard, Wallet, Building2, AlertCircle, MapPin, UtensilsCrossed, Flag, BedDouble, IndianRupee, ChevronDown, ChevronUp, ChevronRight, RefreshCw, Calendar, LogOut, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
    fetchBookingsByUserId, 
    createPayment, 
    updateBooking,
    fetchHotels,
    fetchFood,
    fetchActivities,
    fetchTransports
} from '../../services/api';

const DashboardHome = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('loggedInUser')) || { fullName: 'Alex Rivera', userId: 1 };

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Database-backed customization states
    const [allHotels, setAllHotels] = useState([]);
    const [allFood, setAllFood] = useState([]);
    const [allActivities, setAllActivities] = useState([]);
    const [allTransports, setAllTransports] = useState([]);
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
            const [
                bookingsData, 
                hotelsData, 
                foodData, 
                activitiesData, 
                transportsData
            ] = await Promise.all([
                fetchBookingsByUserId(getSafeUserId()),
                fetchHotels(),
                fetchFood(),
                fetchActivities(),
                fetchTransports()
            ]);

            setBookings(bookingsData);
            setAllHotels(hotelsData);
            setAllFood(foodData);
            setAllActivities(activitiesData);
            setAllTransports(transportsData);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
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
    // Helper to get extras for a specific trip
    const getTripExtras = (tripId) => {
        const id = parseInt(tripId);
        if (isNaN(id)) return { hotel: null, food: [], activities: [], transport: null };

        // Helper to deduplicate by a combination of key fields
        const dedupe = (list, keyFn) => {
            const seen = new Set();
            return list.filter(item => {
                const key = keyFn(item);
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
        };

        const filteredHotels = allHotels.filter(h => h.trip?.tripId === id);
        const filteredFood = allFood.filter(f => f.trip?.tripId === id);
        const filteredActivities = allActivities.filter(a => a.trip?.tripId === id);
        const filteredTransports = allTransports.filter(t => t.trip?.tripId === id);

        return {
            hotel: dedupe(filteredHotels, h => `${h.hotelName}-${h.costPerNight}`)[0] || null,
            food: dedupe(filteredFood, f => `${f.restaurantName}-${f.foodType}-${f.cost}`),
            activities: dedupe(filteredActivities, a => `${a.activityName}-${a.costs}`),
            transport: filteredTransports[0] || null
        };
    };

    const computeTotal = (booking) => {
        const basePrice = parseFloat(booking.trip?.price || 0);
        const extras = getTripExtras(booking.trip?.tripId);
        
        const hotelCost = extras.hotel ? parseFloat(extras.hotel.costPerNight || 0) : 0;
        const foodCost = extras.food.reduce((s, f) => s + parseFloat(f.cost || 0), 0);
        const actCost = extras.activities.reduce((s, a) => s + parseFloat(a.costs || 0), 0);
        const transportCost = extras.transport ? parseFloat(extras.transport.cost || 0) : 0;

        return basePrice + hotelCost + foodCost + actCost + transportCost;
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

    const handleLogout = () => {
        localStorage.removeItem('loggedInUser');
        navigate('/login');
    };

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
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => navigate('/trips')}
                        className="bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-4 rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-100 flex items-center group"
                    >
                        <Navigation className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform" />
                        Plan New Trip
                    </button>
                    <button
                        onClick={handleLogout}
                        className="bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-600 px-8 py-4 rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] transition-all shadow-sm flex items-center group border border-gray-200"
                    >
                        <LogOut className="w-4 h-4 mr-3 group-hover:-translate-x-1 transition-transform" />
                        Sign Out
                    </button>
                </div>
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
                            const grandTotal = computeTotal(booking);
                            const isPending = booking.bookingStatus === 'PENDING';

                            return (
                                <div key={booking.bookingId} className={`bg-white rounded-[2.5rem] overflow-hidden transition-all duration-500 border-2 relative ${isPending ? 'border-[#0A66C2] shadow-2xl shadow-blue-100/50' : 'border-gray-100 shadow-sm'}`}>
                                    {isPending && (
                                        <div className="absolute top-0 right-0 bg-[#0A66C2] text-white px-6 py-2 rounded-bl-3xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-md">
                                            <AlertCircle className="w-4 h-4" /> Action Required: Finalize Booking
                                        </div>
                                    )}

                                    {/* ── CARD HEADER ── */}
                                    <div className="p-8 md:p-10">
                                        <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-8">
                                            <div className="flex items-start gap-6 flex-1 min-w-0">
                                                <div className="w-32 h-32 rounded-[2rem] overflow-hidden shadow-lg flex-shrink-0 relative group">
                                                    <img
                                                        src={booking.trip?.image || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400'}
                                                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                                        alt={booking.trip?.tripTitle}
                                                        onError={e => e.target.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400'}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent"></div>
                                                </div>
                                                <div className="min-w-0 flex-1 pt-1">
                                                    <div className="flex flex-wrap items-center gap-3 mb-3">
                                                        <h3 className="text-2xl font-black text-gray-900 leading-tight">{booking.trip?.tripTitle || 'Trip'}</h3>
                                                        <StatusBadge status={booking.bookingStatus} />
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 font-semibold mb-3">
                                                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#0A66C2]" />{booking.trip?.destination || 'TBA'}</span>
                                                        {(booking.trip?.startDate || booking.trip?.endDate) && (
                                                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#0A66C2]" />{booking.trip?.startDate} → {booking.trip?.endDate}</span>
                                                        )}
                                                    </div>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 bg-gray-50 inline-flex px-3 py-1.5 rounded-lg border border-gray-100">
                                                        Ref: VGR-{booking.bookingId} · Booked {booking.bookingDate}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="text-right flex-shrink-0 bg-blue-50/50 px-6 py-4 rounded-3xl border border-blue-100">
                                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1.5">Grand Total</p>
                                                <p className="text-3xl font-black text-[#0A66C2] flex items-center justify-end tracking-tight">
                                                    <IndianRupee className="w-6 h-6 mr-1" />{grandTotal.toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                        </div>

                                        {/* ── COST BREAKDOWN (RECEIPT) ── */}
                                        {(() => {
                                            const extras = getTripExtras(booking.trip?.tripId);
                                            const hasExtras = extras.hotel || extras.food.length > 0 || extras.activities.length > 0 || extras.transport;
                                            
                                            if (!hasExtras) return null;

                                            return (
                                                <div className="bg-gray-50 rounded-[2rem] p-8 mb-4 border border-gray-100 animate-in fade-in duration-500">
                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 flex items-center"><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Plan & Cost Breakdown</p>
                                                    
                                                    <div className="space-y-4">
                                                        {/* Base Trip */}
                                                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-200 border-dashed">
                                                            <span className="flex items-center"><Flag className="w-4 h-4 mr-2 text-gray-400" /> Base Trip Package</span>
                                                            <span>₹{(booking.trip?.price || 0).toLocaleString('en-IN')}</span>
                                                        </div>

                                                        {/* Unique Hotel */}
                                                        {extras.hotel && (
                                                            <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-200 border-dashed">
                                                                <span className="flex items-center"><BedDouble className="w-4 h-4 mr-2 text-blue-500" /> Hotel: {extras.hotel.hotelName}</span>
                                                                <span className="text-blue-600">+₹{parseFloat(extras.hotel.costPerNight || 0).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        )}

                                                        {/* Unique Transport */}
                                                        {extras.transport && (
                                                            <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-200 border-dashed">
                                                                <span className="flex items-center"><Car className="w-4 h-4 mr-2 text-emerald-500" /> Transport: {extras.transport.providerName}</span>
                                                                <span className="text-emerald-600">+₹{parseFloat(extras.transport.cost || 0).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        )}

                                                        {/* Unique Food Items */}
                                                        {extras.food.map(f => (
                                                            <div key={f.foodId} className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-200 border-dashed">
                                                                <span className="flex items-center"><UtensilsCrossed className="w-4 h-4 mr-2 text-orange-500" /> Dining: {f.restaurantName}</span>
                                                                <span className="text-orange-600">+₹{parseFloat(f.cost || 0).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        ))}

                                                        {/* Unique Activities */}
                                                        {extras.activities.map(a => (
                                                            <div key={a.activityId} className="flex justify-between items-center text-sm font-bold text-gray-800">
                                                                <span className="flex items-center"><Sparkles className="w-4 h-4 mr-2 text-indigo-500" /> Activity: {a.activityName}</span>
                                                                <span className="text-indigo-600">+₹{parseFloat(a.costs || 0).toLocaleString('en-IN')}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    {/* ── PAYMENT SECTION (PENDING ONLY) ── */}
                                    {isPending && (
                                        <div className="border-t-2 border-gray-100 bg-white">
                                            {/* Toggle Header */}
                                            <button
                                                onClick={() => setPS(booking.bookingId, { expanded: !ps.expanded })}
                                                className={`w-full flex items-center justify-between px-10 py-6 text-sm font-black transition-colors ${ps.expanded ? 'text-gray-900 bg-gray-50' : 'text-[#0A66C2] hover:bg-blue-50/30'}`}
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${ps.expanded ? 'bg-[#0A66C2] text-white' : 'bg-blue-100 text-[#0A66C2]'}`}>
                                                        <CreditCard className="w-5 h-5" />
                                                    </span>
                                                    Step 7: Complete Payment 
                                                </span>
                                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60">
                                                    {ps.expanded ? 'Hide Form' : 'Proceed to Checkout'}
                                                    {ps.expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                                </div>
                                            </button>

                                            {/* Expanded Payment Form */}
                                            {ps.expanded && (
                                                <div className="px-10 pb-10 pt-4 space-y-8 bg-gray-50 border-t border-gray-100">
                                                    {/* Method Selector */}
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4">Payment Method</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                            {[
                                                                { id: 'card', label: 'Credit Card', icon: <CreditCard className="w-6 h-6" /> },
                                                                { id: 'upi', label: 'UPI / QR', icon: <Wallet className="w-6 h-6" /> },
                                                                { id: 'bank', label: 'Net Banking', icon: <Building2 className="w-6 h-6" /> },
                                                            ].map(method => (
                                                                <button
                                                                    key={method.id}
                                                                    onClick={() => setPS(booking.bookingId, { method: method.id })}
                                                                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all font-bold ${
                                                                        ps.method === method.id
                                                                        ? 'border-[#0A66C2] bg-white text-[#0A66C2] shadow-lg shadow-blue-100/50'
                                                                        : 'border-gray-200 bg-white text-gray-500 hover:border-blue-200 hover:bg-blue-50/30'
                                                                    }`}
                                                                >
                                                                    {method.icon}
                                                                    <span className="text-sm font-black tracking-tight">{method.label}</span>
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Card Method (Default Focus) */}
                                                    {ps.method === 'card' && (
                                                        <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
                                                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[3rem] -translate-x-10 -translate-y-10"></div>
                                                            <div className="flex justify-between items-start mb-10 relative z-10">
                                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50">Voyager Corporate Card</p>
                                                                <CreditCard className="w-8 h-8 opacity-40" />
                                                            </div>
                                                            <p className="text-3xl font-black tracking-[0.2em] mb-8 font-mono opacity-80 relative z-10">4111 1111 1111 1111</p>
                                                            <div className="flex justify-between items-end relative z-10">
                                                                <div>
                                                                    <p className="text-[9px] opacity-50 uppercase tracking-widest mb-2 border-b border-white/20 pb-1">Card Holder</p>
                                                                    <p className="text-lg font-black uppercase">{user.fullName}</p>
                                                                </div>
                                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 bg-white/10 px-3 py-1 rounded-full">Test Environment</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* UPI Method */}
                                                    {ps.method === 'upi' && (
                                                        <div className="flex flex-col md:flex-row gap-6">
                                                            <div className="flex-1 bg-white p-8 rounded-3xl border-2 border-gray-100">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4 border-b border-gray-100 pb-3">Enter Virtual Payment Address</p>
                                                                <input
                                                                    type="text"
                                                                    value={ps.upiId}
                                                                    onChange={e => setPS(booking.bookingId, { upiId: e.target.value })}
                                                                    placeholder="e.g. name@okhdfc"
                                                                    className="w-full border-2 border-gray-200 rounded-2xl px-6 py-4 text-sm font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0A66C2] focus:ring-4 focus:ring-blue-50 transition-all mb-4"
                                                                />
                                                                <p className="text-xs text-gray-400 font-medium">A payment request will be sent to your UPI app.</p>
                                                            </div>
                                                            <div className="w-full md:w-56 bg-white p-6 rounded-3xl border-2 border-gray-100 flex flex-col items-center text-center">
                                                                <div className="w-32 h-32 bg-gray-100 rounded-xl mb-4 border border-gray-200">
                                                                    {/* Fake QR pattern */}
                                                                    <div className="w-full h-full p-2 grid grid-cols-4 grid-rows-4 gap-1">
                                                                        {[...Array(16)].map((_, i) => <div key={i} className={`rounded-sm ${Math.random() > 0.4 ? 'bg-gray-800' : 'bg-transparent'}`} />)}
                                                                    </div>
                                                                </div>
                                                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Scan to Pay</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Net Banking */}
                                                    {ps.method === 'bank' && (
                                                        <div className="bg-white rounded-3xl p-10 border-2 border-gray-100 text-center">
                                                            <Building2 className="w-12 h-12 text-[#0A66C2] mx-auto mb-4" />
                                                            <p className="text-lg font-black text-gray-900 mb-2">Net Banking Portal</p>
                                                            <p className="text-sm text-gray-500 max-w-sm mx-auto">You will be securely redirected to your bank's portal upon checkout.</p>
                                                        </div>
                                                    )}

                                                    {/* Error */}
                                                    {ps.error && (
                                                        <div className="flex items-start gap-3 bg-red-50 border-l-4 border-red-500 px-6 py-5 rounded-r-2xl m-2">
                                                            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                                            <p className="text-sm font-bold text-red-700 leading-relaxed">{ps.error}</p>
                                                        </div>
                                                    )}

                                                    {/* Checkout Button */}
                                                    <button
                                                        onClick={() => handleCompletePayment(booking)}
                                                        disabled={ps.processing}
                                                        className="w-full bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-xl shadow-blue-200 hover:shadow-2xl hover:shadow-blue-300"
                                                    >
                                                        {ps.processing
                                                            ? <><Loader2 className="w-5 h-5 animate-spin" /> Authorizing Payment...</>
                                                            : <>Confirm & Pay ₹{grandTotal.toLocaleString('en-IN')} <ChevronRight className="w-5 h-5" /></>
                                                        }
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ── CONFIRMED FOOTER ── */}
                                    {!isPending && (
                                        <div className="bg-gradient-to-r from-emerald-50 to-green-50/30 px-10 py-5 flex items-center justify-between border-t border-emerald-100">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                                <p className="text-sm font-black text-emerald-800">Trip Confirmed & Paid</p>
                                            </div>
                                            <button className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:underline">Download Itinerary</button>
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
