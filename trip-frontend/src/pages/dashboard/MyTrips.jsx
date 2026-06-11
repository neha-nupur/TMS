import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Map, MapPin, Calendar, CheckCircle2, AlertCircle,
    Loader2, IndianRupee, BedDouble, UtensilsCrossed,
    Flag, Car, Sparkles, RefreshCw, ArrowRight, CreditCard,
    Clock, Ticket, MoreVertical, XCircle
} from 'lucide-react';
import {
    fetchBookingsByUserId, fetchHotels, fetchFood, fetchActivities, fetchTransports
} from '../../services/api';

const MyTrips = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('loggedInUser')) || { fullName: 'Traveller', userId: 1 };

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [allHotels, setAllHotels] = useState([]);
    const [allFood, setAllFood] = useState([]);
    const [allActivities, setAllActivities] = useState([]);
    const [allTransports, setAllTransports] = useState([]);
    const [activeTab, setActiveTab] = useState('all');

    const getSafeUserId = () => {
        const rawId = parseInt(user.userId);
        return (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;
    };

    const loadData = async () => {
        try {
            setLoading(true);
            const [bookingsData, hotelsData, foodData, activitiesData, transportsData] = await Promise.all([
                fetchBookingsByUserId(getSafeUserId()),
                fetchHotels(), fetchFood(), fetchActivities(), fetchTransports()
            ]);
            setBookings(bookingsData);
            setAllHotels(hotelsData);
            setAllFood(foodData);
            setAllActivities(activitiesData);
            setAllTransports(transportsData);
        } catch (err) {
            console.error('Failed to load trips:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const dedupe = (list, keyFn) => {
        const seen = new Set();
        return list.filter(item => { const key = keyFn(item); if (seen.has(key)) return false; seen.add(key); return true; });
    };

    const getTripExtras = (tripId) => {
        const id = parseInt(tripId);
        if (isNaN(id)) return { hotel: null, food: [], activities: [], transport: null };
        return {
            hotel: dedupe(allHotels.filter(h => h.trip?.tripId === id), h => `${h.hotelName}-${h.costPerNight}`)[0] || null,
            food: dedupe(allFood.filter(f => f.trip?.tripId === id), f => `${f.restaurantName}-${f.cost}`),
            activities: dedupe(allActivities.filter(a => a.trip?.tripId === id), a => `${a.activityName}-${a.costs}`),
            transport: allTransports.filter(t => t.trip?.tripId === id)[0] || null,
        };
    };

    const computeTotal = (booking) => {
        const base = parseFloat(booking.trip?.price || 0);
        const extras = getTripExtras(booking.trip?.tripId);
        const h = extras.hotel ? parseFloat(extras.hotel.costPerNight || 0) : 0;
        const f = extras.food.reduce((s, x) => s + parseFloat(x.cost || 0), 0);
        const a = extras.activities.reduce((s, x) => s + parseFloat(x.costs || 0), 0);
        const t = extras.transport ? parseFloat(extras.transport.cost || 0) : 0;
        return base + h + f + a + t;
    };

    // Tab filtering
    const now = new Date();
    const tabBookings = bookings.filter(b => {
        if (activeTab === 'all') return true;
        if (activeTab === 'upcoming') {
            return b.bookingStatus === 'CONFIRMED' &&
                (b.trip?.startDate ? new Date(b.trip.startDate) >= now : true);
        }
        if (activeTab === 'cancelled') return b.bookingStatus === 'CANCELLED';
        return true;
    });

    const tabs = [
        { id: 'all', label: 'My Trips', count: bookings.length },
        { id: 'upcoming', label: 'Upcoming Trips', count: bookings.filter(b => b.bookingStatus === 'CONFIRMED').length },
        { id: 'cancelled', label: 'Cancelled Trips', count: bookings.filter(b => b.bookingStatus === 'CANCELLED').length },
    ];

    const StatusBadge = ({ status }) => {
        const cfg = {
            CONFIRMED: { bg: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500', label: 'Confirmed' },
            PENDING: { bg: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500 animate-pulse', label: 'Pending Payment' },
            CANCELLED: { bg: 'bg-red-100 text-red-700', dot: 'bg-red-500', label: 'Cancelled' },
        }[status] || { bg: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400', label: status };
        return (
            <span className={`inline-flex items-center gap-1.5 text-[9px] font-black uppercase px-3 py-1.5 rounded-full tracking-widest ${cfg.bg}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
            </span>
        );
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
                        My <span className="text-[#0A66C2] italic">Journeys</span>
                    </h1>
                    <p className="text-gray-400 font-medium text-lg">Manage your upcoming escapes and past adventures.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={loadData}
                        className="flex items-center gap-2 text-[10px] font-black text-[#0A66C2] uppercase tracking-widest hover:underline">
                        <RefreshCw size={12} /> Refresh
                    </button>
                    <button onClick={() => navigate('/trips')}
                        className="bg-[#0A66C2] hover:bg-[#004182] text-white px-8 py-4 rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-100 flex items-center gap-3 group">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        Book New Trip
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
                {tabs.map(tab => (
                    <button key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-6 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                            activeTab === tab.id
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}>
                        {tab.label}
                        <span className={`ml-2 text-[9px] px-1.5 py-0.5 rounded-full ${
                            activeTab === tab.id ? 'bg-[#0A66C2] text-white' : 'bg-gray-200 text-gray-500'
                        }`}>{tab.count}</span>
                    </button>
                ))}
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading your trips...</p>
                </div>
            ) : tabBookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border border-dashed border-gray-200 text-center px-6">
                    <Map className="w-14 h-14 text-gray-200 mb-4" />
                    <h3 className="text-2xl font-bold text-gray-700 mb-2">
                        {activeTab === 'cancelled' ? 'No cancelled trips' : activeTab === 'upcoming' ? 'No upcoming trips' : 'No bookings yet'}
                    </h3>
                    <p className="text-gray-400 text-sm mb-8 max-w-xs">
                        {activeTab === 'all' ? 'Start exploring and book your perfect adventure.' : 'Check back after booking a trip.'}
                    </p>
                    <button onClick={() => navigate('/trips')}
                        className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-colors shadow-lg shadow-blue-100">
                        Explore Trips
                    </button>
                </div>
            ) : (
                <div className="space-y-5">
                    {tabBookings.map(booking => {
                        const extras = getTripExtras(booking.trip?.tripId);
                        const grandTotal = computeTotal(booking);
                        const isPending = booking.bookingStatus === 'PENDING';
                        const isCancelled = booking.bookingStatus === 'CANCELLED';
                        const hasExtras = extras.hotel || extras.food.length > 0 || extras.activities.length > 0 || extras.transport;
                        const days = booking.trip?.startDate && booking.trip?.endDate
                            ? Math.ceil((new Date(booking.trip.endDate) - new Date(booking.trip.startDate)) / 86400000)
                            : 7;

                        return (
                            <div key={booking.bookingId}
                                className={`bg-white rounded-[2.5rem] overflow-hidden border-2 transition-all duration-300 ${
                                    isPending ? 'border-amber-200 shadow-xl shadow-amber-50' :
                                    isCancelled ? 'border-gray-100 opacity-60' :
                                    'border-gray-100 shadow-sm hover:shadow-lg'
                                }`}>
                                <div className="p-8">
                                    {/* Card Top */}
                                    <div className="flex flex-col md:flex-row items-start gap-6">
                                        {/* Image */}
                                        <div className="w-36 h-36 rounded-[1.5rem] overflow-hidden shadow-lg flex-shrink-0 relative">
                                            <img
                                                src={booking.trip?.image || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400'}
                                                alt={booking.trip?.tripTitle}
                                                className="w-full h-full object-cover"
                                                onError={e => e.target.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=400'}
                                            />
                                            {isCancelled && (
                                                <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
                                                    <XCircle className="w-8 h-8 text-white" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                                <h3 className="text-xl font-black text-gray-900">{booking.trip?.tripTitle || 'Trip'}</h3>
                                                <StatusBadge status={booking.bookingStatus} />
                                            </div>
                                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 font-semibold mb-3">
                                                <span className="flex items-center gap-1.5">
                                                    <MapPin className="w-4 h-4 text-[#0A66C2]" /> {booking.trip?.destination || 'TBA'}
                                                </span>
                                                {booking.trip?.startDate && (
                                                    <span className="flex items-center gap-1.5">
                                                        <Calendar className="w-4 h-4 text-[#0A66C2]" />
                                                        {booking.trip.startDate} → {booking.trip.endDate}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1.5 text-gray-400">
                                                    <Clock className="w-4 h-4" /> {days} days
                                                </span>
                                            </div>

                                            {/* Extras chips */}
                                            <div className="flex flex-wrap gap-2">
                                                {extras.hotel && (
                                                    <span className="flex items-center gap-1 bg-blue-50 text-blue-700 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                                                        <BedDouble className="w-3 h-3" /> {extras.hotel.hotelName}
                                                    </span>
                                                )}
                                                {extras.transport && (
                                                    <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                                                        <Car className="w-3 h-3" /> {extras.transport.providerName}
                                                    </span>
                                                )}
                                                {extras.food.length > 0 && (
                                                    <span className="flex items-center gap-1 bg-orange-50 text-orange-700 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                                                        <UtensilsCrossed className="w-3 h-3" /> {extras.food.length} meals
                                                    </span>
                                                )}
                                                {extras.activities.length > 0 && (
                                                    <span className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                                                        <Sparkles className="w-3 h-3" /> {extras.activities.length} activities
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right: Total + Actions */}
                                        <div className="flex-shrink-0 text-right">
                                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Total</p>
                                            <p className="text-2xl font-black text-[#0A66C2] flex items-center justify-end">
                                                <IndianRupee className="w-5 h-5" />{grandTotal.toLocaleString('en-IN')}
                                            </p>
                                            <p className="text-[9px] text-gray-400 font-bold mt-1">Ref: VGR-{booking.bookingId}</p>

                                            <div className="flex items-center gap-2 mt-4 justify-end">
                                                {!isCancelled && (
                                                    <button
                                                        onClick={() => navigate(`/ticket/${booking.bookingId}`, {
                                                            state: { trip: booking.trip, amount: grandTotal, bookingId: booking.bookingId }
                                                        })}
                                                        className="flex items-center gap-1.5 bg-gray-900 hover:bg-[#0A66C2] text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all"
                                                    >
                                                        <Ticket className="w-3.5 h-3.5" /> View Ticket
                                                    </button>
                                                )}
                                                {isPending && (
                                                    <button onClick={() => navigate(`/customize-trip/${booking.trip.tripId}`)}
                                                        className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all">
                                                        <CreditCard className="w-3.5 h-3.5" /> Pay Now
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Confirmed footer */}
                                {!isPending && !isCancelled && (
                                    <div className="bg-gradient-to-r from-emerald-50 to-green-50/30 px-8 py-4 flex items-center justify-between border-t border-emerald-100">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                            <p className="text-xs font-black text-emerald-800">Trip Confirmed & Paid · Booked on {booking.bookingDate}</p>
                                        </div>
                                    </div>
                                )}
                                {isPending && (
                                    <div className="bg-amber-50 px-8 py-4 flex items-center justify-between border-t border-amber-100">
                                        <div className="flex items-center gap-3">
                                            <AlertCircle className="w-4 h-4 text-amber-600" />
                                            <p className="text-xs font-black text-amber-700">Payment pending — complete to confirm your trip.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyTrips;
