import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchTripById, createBooking } from '../services/api';
import { ArrowLeft, MapPin, Calendar, Clock, ShieldCheck, Users, Star, RefreshCw, AlertCircle, Loader2, ChevronRight, IndianRupee } from 'lucide-react';
import PlannerLayout from '../components/PlannerLayout';

const TripDetail = () => {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Booking State
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingError, setBookingError] = useState(null);

    const loadTripData = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchTripById(tripId);
            setTrip(data);
        } catch (err) {
            setError('We encountered a problem fetching this trip. Please ensure your backend server is active.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (tripId) {
            loadTripData();
        }
    }, [tripId]);

    const handleBookTrip = async () => {
        const userData = localStorage.getItem('loggedInUser');
        if (!userData) {
            setBookingError('Please log in to your Voyager account to proceed.');
            setTimeout(() => navigate('/login'), 2500);
            return;
        }

        const user = JSON.parse(userData);
        const rawId = parseInt(user.userId);
        const safeUserId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;

        try {
            setBookingLoading(true);
            setBookingError(null);

            const currentDate = new Date().toISOString().split('T')[0];

            // Step 1: Create PENDING booking
            const bookingRequest = {
                user: { userId: safeUserId },
                trip: { tripId: parseInt(tripId) },
                bookingDate: currentDate,
                bookingStatus: 'PENDING'
            };

            const createdBooking = await createBooking(bookingRequest);

            if (!createdBooking?.bookingId) {
                throw new Error('Failed to receive booking confirmation from server.');
            }

            // Store pendingBookingId for the flow
            localStorage.setItem('pendingBookingId', String(createdBooking.bookingId));
            localStorage.setItem('selectedTrip', JSON.stringify(trip));

            // Step 2: Navigate to Customize page
            navigate(`/customize-trip/${tripId}`);

        } catch (err) {
            console.error('Booking creation failed:', err.response?.data || err);
            setBookingError(
                err.response?.data?.message || 'Unable to start booking. Please try again.'
            );
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <p className="uppercase font-black text-gray-400 tracking-[0.2em] text-xs animate-pulse">Syncing Adventure Data...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-6 font-outfit">
            <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl border border-red-50 text-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-8 h-8 text-red-500" />
                </div>
                <h2 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-tight">Access Error</h2>
                <p className="text-gray-500 mb-8 font-light text-sm leading-relaxed">{error}</p>
                <div className="flex flex-col gap-3">
                    <button onClick={loadTripData} className="flex items-center justify-center space-x-3 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-black uppercase tracking-widest text-[10px] transition-all shadow-lg shadow-red-100"><RefreshCw className="w-4 h-4" /><span>Retry Connection</span></button>
                    <button onClick={() => navigate('/trips')} className="text-gray-400 hover:text-gray-900 font-black uppercase tracking-widest text-[9px] transition-colors">Return to Trips</button>
                </div>
            </div>
        </div>
    );

    const {
        tripTitle = 'Exclusive Journey',
        destination = 'Global Destination',
        tripType = 'Signature',
        season = 'Seasonal',
        paceLevel = 'Flexible',
        riskLevel = 'Low',
        startDate = 'TBA',
        endDate = 'TBA',
        maxCapacity = 0,
        rating,
        image,
        price = 0
    } = trip;

    return (
        <PlannerLayout currentStep="destination">
            {/* Header / Title Section */}
            <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="inline-flex items-center space-x-2.5 bg-blue-50/50 px-4 py-1.5 rounded-full mb-4 border border-blue-100 w-fit">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#0A66C2]">Step 1 of 6</span>
                </div>

                <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight leading-tight">
                    Confirm your <span className="text-[#0A66C2] italic">Destination</span>
                </h1>
                <p className="text-gray-500 font-medium max-w-2xl text-lg">
                    Before we customize your experience, review the core details of {tripTitle}.
                </p>
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start mb-20 animate-in fade-in duration-1000 delay-150 fill-mode-both">
                
                {/* Image Details Column (takes up 2 cols) */}
                <div className="lg:col-span-2">
                    <div className="rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-100/30 border border-gray-100 relative group">
                        <img src={image} alt={tripTitle} className="w-full aspect-[4/5] object-cover transition-transform duration-[2000ms] group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-gray-900/10 to-transparent"></div>
                        <div className="absolute bottom-6 left-6 right-6 text-white">
                            <h3 className="text-2xl font-black tracking-tight mb-2 leading-tight">{tripTitle}</h3>
                            <div className="flex items-center text-[10px] font-black tracking-widest uppercase opacity-90 mb-4">
                                <MapPin className="w-3 h-3 mr-1" /> {destination}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-md text-[8px] font-black border border-white/20">{tripType}</span>
                                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-md text-[8px] font-black border border-white/20">{season}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form / Specs Column (takes up 3 cols) */}
                <div className="lg:col-span-3 flex flex-col h-full space-y-6">
                    
                    {/* Specs Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl">
                            <Calendar className="w-5 h-5 text-[#0A66C2] mb-4" />
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Departure Dates</p>
                            <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{startDate} - {endDate}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl">
                            <Users className="w-5 h-5 text-[#0A66C2] mb-4" />
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Max Capacity</p>
                            <p className="text-sm font-black text-gray-900 uppercase tracking-tight">{maxCapacity} Travelers</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl">
                            <Clock className="w-5 h-5 text-[#0A66C2] mb-4" />
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Pace & Risk</p>
                            <p className="text-sm font-black text-gray-900 tracking-tight">{paceLevel} · {riskLevel}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl">
                            <Star className="w-5 h-5 text-[#0A66C2] mb-4" />
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Rating</p>
                            <p className="text-sm font-black text-gray-900 tracking-tight">{rating} / 5.0</p>
                        </div>
                    </div>

                    {bookingError && (
                        <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-start space-x-3">
                            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                            <p className="text-xs font-bold text-red-600 leading-relaxed">{bookingError}</p>
                        </div>
                    )}

                    {/* Booking CTA Box */}
                    <div className="mt-auto pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div>
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">Base Price</p>
                            <div className="flex items-baseline gap-1">
                                <p className="text-3xl font-black text-gray-900 tracking-tighter">₹{price.toLocaleString()}</p>
                                <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">/ person</span>
                            </div>
                        </div>

                        <button
                            onClick={handleBookTrip}
                            disabled={bookingLoading}
                            className="w-full sm:w-auto px-10 py-5 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all shadow-xl flex items-center justify-center gap-3 bg-[#0A66C2] hover:bg-[#004182] text-white shadow-blue-100 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {bookingLoading
                                ? <><Loader2 className="w-4 h-4 animate-spin" /> Preparing Planner...</>
                                : <>Continue to Hotels <ChevronRight className="w-4 h-4" /></>
                            }
                        </button>
                    </div>
                </div>
            </div>
        </PlannerLayout>
    );
};

export default TripDetail;
