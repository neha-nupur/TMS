import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchTripById, fetchHotels, fetchFood, fetchActivities, createBooking } from '../services/api';
import { ArrowLeft, MapPin, Calendar, Clock, ShieldCheck, Users, Star, RefreshCw, AlertCircle, CheckCircle2, Loader2, ChevronRight, Building, IndianRupee, BedDouble, UtensilsCrossed, Flag } from 'lucide-react';
import { MdLocationOn, MdAccessTime, MdDateRange } from 'react-icons/md';

const TripDetail = () => {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Hotels State
    const [hotels, setHotels] = useState([]);
    const [hotelsLoading, setHotelsLoading] = useState(true);
    const [selectedHotel, setSelectedHotel] = useState(null);

    // Food State
    const [foodItems, setFoodItems] = useState([]);
    const [foodLoading, setFoodLoading] = useState(true);
    const [selectedFoodItems, setSelectedFoodItems] = useState([]);

    // Activities State
    const [activities, setActivities] = useState([]);
    const [activitiesLoading, setActivitiesLoading] = useState(true);
    const [selectedActivities, setSelectedActivities] = useState([]);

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

    const loadHotelsData = async () => {
        try {
            setHotelsLoading(true);
            const data = await fetchHotels();
            setHotels(data.filter(hotel => hotel.trip?.tripId === parseInt(tripId)));
        } catch (err) {
            console.error('Failed to load hotels:', err);
        } finally {
            setHotelsLoading(false);
        }
    };

    const loadFoodData = async () => {
        try {
            setFoodLoading(true);
            const data = await fetchFood();
            setFoodItems(data.filter(food => food.trip?.tripId === parseInt(tripId)));
        } catch (err) {
            console.error('Failed to load food options:', err);
        } finally {
            setFoodLoading(false);
        }
    };

    const loadActivitiesData = async () => {
        try {
            setActivitiesLoading(true);
            const data = await fetchActivities();
            setActivities(data.filter(act => act.trip?.tripId === parseInt(tripId)));
        } catch (err) {
            console.error('Failed to load activities:', err);
        } finally {
            setActivitiesLoading(false);
        }
    };

    useEffect(() => {
        if (tripId) {
            loadTripData();
            loadHotelsData();
            loadFoodData();
            loadActivitiesData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tripId]);

    // SIMPLIFIED: Creates PENDING booking, saves customizations, goes to Dashboard
    const handleProceedToCheckout = async () => {
        const userData = localStorage.getItem('loggedInUser');
        if (!userData) {
            setBookingError('Please log in to your Voyager account to proceed.');
            setTimeout(() => navigate('/login'), 2500);
            return;
        }

        const user = JSON.parse(userData);
        // Sanitize userId — must be a positive real integer
        // Fallback to 1 (known-good demo user) if userId is missing, 0, or the old mock 9999
        const rawId = parseInt(user.userId);
        const safeUserId = (!rawId || rawId <= 0 || rawId === 9999) ? 1 : rawId;

        try {
            setBookingLoading(true);
            setBookingError(null);

            const currentDate = new Date().toISOString().split('T')[0];

            // Create a PENDING booking — payment happens in the Dashboard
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

            // Save full customization selections to localStorage
            localStorage.setItem('selectedTrip', JSON.stringify(trip));
            localStorage.setItem('pendingBookingId', String(createdBooking.bookingId));
            if (selectedHotel) {
                localStorage.setItem('selectedHotel', JSON.stringify(selectedHotel));
            } else {
                localStorage.removeItem('selectedHotel');
            }
            if (selectedFoodItems.length > 0) {
                localStorage.setItem('selectedFoodItems', JSON.stringify(selectedFoodItems));
            } else {
                localStorage.removeItem('selectedFoodItems');
            }
            if (selectedActivities.length > 0) {
                localStorage.setItem('selectedActivities', JSON.stringify(selectedActivities));
            } else {
                localStorage.removeItem('selectedActivities');
            }

            // Navigate to Dashboard for payment completion
            navigate('/dashboard');

        } catch (err) {
            console.error('Booking creation failed:', err.response?.data || err);
            setBookingError(
                err.response?.data?.message ||
                (typeof err.response?.data === 'string' ? err.response.data : 'Unable to create booking. Please try again.')
            );
        } finally {
            setBookingLoading(false);
        }
    };

    const toggleHotelSelection = (hotel) => {
        setSelectedHotel(prev => prev?.hotelId === hotel.hotelId ? null : hotel);
    };

    const toggleFoodSelection = (food) => {
        const isSelected = selectedFoodItems.some(item => item.foodId === food.foodId);
        setSelectedFoodItems(isSelected
            ? selectedFoodItems.filter(item => item.foodId !== food.foodId)
            : [...selectedFoodItems, food]
        );
    };

    const toggleActivitySelection = (activity) => {
        const isSelected = selectedActivities.some(item => item.activityId === activity.activityId);
        setSelectedActivities(isSelected
            ? selectedActivities.filter(item => item.activityId !== activity.activityId)
            : [...selectedActivities, activity]
        );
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
        suitableAgeGroup = 'All Ages',
        season = 'Seasonal',
        paceLevel = 'Flexible',
        riskLevel = 'Low',
        startDate = 'TBA',
        endDate = 'TBA',
        maxCapacity = 0,
        price = 14999,
        rating = 4.8,
        image = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1200'
    } = trip;

    const grandTotal = price
        + (selectedHotel ? (selectedHotel.totalHotelCost || 0) : 0)
        + selectedFoodItems.reduce((acc, f) => acc + (f.cost || 0), 0)
        + selectedActivities.reduce((acc, a) => acc + (a.costs || 0), 0);

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-16 font-outfit">
            <div className="max-w-7xl mx-auto px-6 md:px-12">
                {/* Back Button */}
                <button
                    onClick={() => navigate('/trips')}
                    className="flex items-center text-xs font-black text-gray-400 hover:text-blue-600 transition-colors uppercase tracking-[0.15em] mb-10 group"
                >
                    <ArrowLeft className="w-3.5 h-3.5 mr-2 group-hover:-translate-x-1.5 transition-transform" />
                    Back to Explore
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-20">

                    {/* Left Column: Image */}
                    <div className="sticky top-28">
                        <div className="rounded-[3rem] overflow-hidden shadow-2xl shadow-blue-100/50 border-[10px] border-white ring-1 ring-gray-100 relative group">
                            <img src={image} alt={tripTitle} className="w-full aspect-[4/5] object-cover transition-transform duration-1000 group-hover:scale-105" />
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent opacity-60"></div>
                            <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end text-white">
                                <div>
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-1.5 opacity-80">Primary Destination</p>
                                    <div className="flex items-center text-xl font-black tracking-tight"><MapPin className="w-5 h-5 mr-1.5 text-blue-400" />{destination}</div>
                                </div>
                                <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/30 flex items-center space-x-1.5">
                                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                                    <span className="font-black text-xs">{rating}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Details & Booking Panel */}
                    <div className="flex flex-col">
                        <div className="inline-flex items-center space-x-2.5 bg-blue-50/50 px-4 py-1.5 rounded-full mb-6 border border-blue-100 w-fit">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /><span className="text-[9px] font-black uppercase tracking-widest text-blue-700">Voyager Premium Experience</span>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight tracking-tight">{tripTitle}</h1>

                        <div className="flex flex-wrap gap-2.5 mb-10">
                            {[{ val: tripType, color: 'bg-gray-900' }, { val: season, color: 'bg-amber-500' }, { val: `${paceLevel} Pace`, color: 'bg-blue-600' }, { val: `${riskLevel} Risk`, color: 'bg-emerald-600' }].map((tag, i) => (
                                <span key={i} className={`px-4 py-2 rounded-xl ${tag.color} text-white text-[9px] font-black uppercase tracking-widest`}>{tag.val}</span>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-6 py-8 border-y border-gray-100 mb-8">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-50 flex items-center justify-center text-blue-600"><Calendar className="w-5 h-5" /></div>
                                <div><p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-0.5">Dates</p><p className="text-[11px] font-black text-gray-900 uppercase">{startDate} - {endDate}</p></div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-50 flex items-center justify-center text-blue-600"><Users className="w-5 h-5" /></div>
                                <div><p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-0.5">Capacity</p><p className="text-[11px] font-black text-gray-900 uppercase">{maxCapacity} Seats Available</p></div>
                            </div>
                        </div>

                        {bookingError && (
                            <div className="bg-red-50 p-5 rounded-2xl border border-red-100 mb-6 flex items-center space-x-3">
                                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                                <p className="text-[10px] font-black text-red-600 uppercase tracking-widest leading-relaxed">{bookingError}</p>
                            </div>
                        )}

                        {/* Booking Summary Card */}
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-100/20 border border-gray-50">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1.5">Customized Total</p>
                            <div className="flex items-baseline gap-1.5 mb-2">
                                <p className="text-4xl font-black text-gray-900 tracking-tighter">₹{grandTotal.toLocaleString()}</p>
                                <span className="text-gray-400 text-xs font-medium">/ person</span>
                            </div>

                            {/* Selection Summary */}
                            <div className="space-y-1.5 mb-6 mt-4">
                                <div className="flex justify-between text-xs text-gray-500 font-medium">
                                    <span>Base trip</span><span className="font-black text-gray-800">₹{price.toLocaleString()}</span>
                                </div>
                                {selectedHotel && (
                                    <div className="flex justify-between text-xs text-blue-600 font-medium">
                                        <span>🏨 {selectedHotel.hotelName}</span>
                                        <span className="font-black">+₹{(selectedHotel.totalHotelCost || 0).toLocaleString()}</span>
                                    </div>
                                )}
                                {selectedFoodItems.map(f => (
                                    <div key={f.foodId} className="flex justify-between text-xs text-orange-600 font-medium">
                                        <span>🍽 {f.restaurantName}</span>
                                        <span className="font-black">+₹{(f.cost || 0).toLocaleString()}</span>
                                    </div>
                                ))}
                                {selectedActivities.map(a => (
                                    <div key={a.activityId} className="flex justify-between text-xs text-indigo-600 font-medium">
                                        <span>🏔 {a.activityName}</span>
                                        <span className="font-black">+₹{(a.costs || 0).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>

                            <p className="text-xs text-gray-400 font-medium mb-5 border-t border-gray-50 pt-4">Select hotels, food, and activities below. Complete payment on the dashboard.</p>

                            <button
                                onClick={handleProceedToCheckout}
                                disabled={bookingLoading}
                                className="w-full px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl flex items-center justify-center gap-2 bg-gray-900 hover:bg-[#0A66C2] text-white hover:shadow-blue-200 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {bookingLoading
                                    ? <><Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />Creating Booking...</>
                                    : <>Continue to Checkout <ChevronRight className="w-3.5 h-3.5" /></>
                                }
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Available Hotels Section ── */}
                <div className="mt-4 pt-12 border-t-2 border-gray-100/50">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-[#0A66C2]/10 rounded-2xl flex items-center justify-center text-[#0A66C2]"><BedDouble className="w-6 h-6" /></div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Available Hotels <span className="text-gray-400 font-medium text-lg ml-2">(Optional)</span></h2>
                            <p className="text-gray-500 font-medium text-sm mt-1">Select an accommodation to customize this trip.</p>
                        </div>
                    </div>

                    {hotelsLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                            <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0A66C2] rounded-full animate-spin mb-4"></div>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Searching for accommodations...</p>
                        </div>
                    ) : hotels.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-dashed border-gray-200 text-center px-6">
                            <Building className="w-10 h-10 text-gray-200 mb-3" />
                            <h3 className="text-lg font-bold text-gray-700 mb-1">No Hotels Available</h3>
                            <p className="text-gray-400 text-sm">No linked hotels for this trip. Continue booking the base trip above.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {hotels.map(hotel => (
                                <div key={hotel.hotelId} className={`bg-white rounded-3xl p-6 flex flex-col shadow-sm transition-all duration-300 group ${selectedHotel?.hotelId === hotel.hotelId ? 'border-2 border-emerald-500' : 'border border-gray-100 hover:shadow-lg hover:-translate-y-1'}`}>
                                    <h4 className="text-xl font-black text-gray-900 mb-2 line-clamp-1">{hotel.hotelName}</h4>
                                    <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-50">
                                        <span className="flex items-center text-xs font-semibold text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100"><MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-400" /> {hotel.city}</span>
                                        <span className="flex items-center text-xs font-bold text-gray-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100"><Star className="w-3.5 h-3.5 mr-1 text-amber-400 fill-amber-400" /> {Math.round(hotel.starRating || 0)}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div><p className="text-[9px] uppercase font-black text-gray-400 tracking-widest mb-1">Per Night</p><p className="text-sm font-bold text-gray-900 flex items-center"><IndianRupee className="w-3 h-3 mr-0.5" /> {(hotel.costPerNight || 0).toLocaleString('en-IN')}</p></div>
                                        <div><p className="text-[9px] uppercase font-black text-[#0A66C2] tracking-widest mb-1">Total Stay</p><p className="text-lg font-black text-gray-900 flex items-center"><IndianRupee className="w-4 h-4 mr-0.5 text-gray-600" /> {(hotel.totalHotelCost || 0).toLocaleString('en-IN')}</p></div>
                                    </div>
                                    <button onClick={() => toggleHotelSelection(hotel)} className={`mt-auto w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center ${selectedHotel?.hotelId === hotel.hotelId ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-[#0A66C2]/10 hover:bg-[#0A66C2] text-[#0A66C2] hover:text-white'}`}>
                                        {selectedHotel?.hotelId === hotel.hotelId ? <>Selected <CheckCircle2 className="w-4 h-4 ml-1.5" /></> : <>Select Hotel <ChevronRight className="w-4 h-4 ml-1" /></>}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Available Food Section ── */}
                <div className="mt-16 pt-12 border-t-2 border-gray-100/50 mb-12">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600"><UtensilsCrossed className="w-6 h-6" /></div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Available Food Options <span className="text-gray-400 font-medium text-lg ml-2">(Optional)</span></h2>
                            <p className="text-gray-500 font-medium text-sm mt-1">Enhance your journey with curated dining experiences.</p>
                        </div>
                    </div>

                    {foodLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                            <div className="w-10 h-10 border-4 border-orange-100 border-t-orange-500 rounded-full animate-spin mb-4"></div>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Finding culinary options...</p>
                        </div>
                    ) : foodItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-dashed border-gray-200 text-center px-6">
                            <UtensilsCrossed className="w-10 h-10 text-gray-200 mb-3" />
                            <h3 className="text-lg font-bold text-gray-700 mb-1">No Dining Extras</h3>
                            <p className="text-gray-400 text-sm">No advanced dining packages for this trip. Local options available on arrival.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {foodItems.map(food => {
                                const isSelected = selectedFoodItems.some(item => item.foodId === food.foodId);
                                return (
                                    <div key={food.foodId} className={`bg-white rounded-3xl p-6 flex flex-col shadow-sm transition-all duration-300 ${isSelected ? 'border-2 border-emerald-500' : 'border border-gray-100 hover:shadow-lg hover:-translate-y-1'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="inline-flex items-center bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100"><span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">{food.foodType}</span></div>
                                            {isSelected && <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center"><CheckCircle2 className="w-4 h-4" /></div>}
                                        </div>
                                        <h4 className="text-xl font-black text-gray-900 mb-1">{food.restaurantName}</h4>
                                        <p className="text-xs font-semibold text-gray-500 mb-6">{food.cuisineType} Cuisine</p>
                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <div><p className="text-[9px] uppercase font-black text-gray-400 tracking-widest mb-1">Date</p><p className="text-sm font-bold text-gray-900">{food.mealDate}</p></div>
                                            <div><p className="text-[9px] uppercase font-black text-orange-600 tracking-widest mb-1">Cost</p><p className="text-lg font-black text-gray-900 flex items-center"><IndianRupee className="w-4 h-4 mr-0.5 text-gray-600" /> {(food.cost || 0).toLocaleString('en-IN')}</p></div>
                                        </div>
                                        <button onClick={() => toggleFoodSelection(food)} className={`mt-auto w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center ${isSelected ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-orange-100 hover:bg-orange-500 text-orange-600 hover:text-white'}`}>
                                            {isSelected ? 'Added to Cart' : 'Add to Trip'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* ── Available Activities Section ── */}
                <div className="mt-8 pt-12 border-t-2 border-gray-100/50 mb-16">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600"><Flag className="w-6 h-6" /></div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Available Activities <span className="text-gray-400 font-medium text-lg ml-2">(Optional)</span></h2>
                            <p className="text-gray-500 font-medium text-sm mt-1">Make your journey memorable with exclusive experiences.</p>
                        </div>
                    </div>

                    {activitiesLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                            <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Discovering local adventures...</p>
                        </div>
                    ) : activities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-dashed border-gray-200 text-center px-6">
                            <Flag className="w-10 h-10 text-gray-200 mb-3" />
                            <h3 className="text-lg font-bold text-gray-700 mb-1">No Additional Activities</h3>
                            <p className="text-gray-400 text-sm">No activity packages for this specific trip yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {activities.map(activity => {
                                const isSelected = selectedActivities.some(item => item.activityId === activity.activityId);
                                return (
                                    <div key={activity.activityId} className={`bg-white rounded-3xl p-6 flex flex-col shadow-sm transition-all duration-300 ${isSelected ? 'border-2 border-emerald-500' : 'border border-gray-100 hover:shadow-lg hover:-translate-y-1'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="inline-flex items-center bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 text-indigo-600">
                                                <MdLocationOn className="w-3.5 h-3.5 mr-1" />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{activity.location}</span>
                                            </div>
                                            {isSelected && <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center"><CheckCircle2 className="w-4 h-4" /></div>}
                                        </div>
                                        <h4 className="text-xl font-black text-gray-900 mb-6">{activity.activityName}</h4>
                                        <div className="space-y-3 mb-8">
                                            <div className="flex items-center space-x-3 text-sm font-semibold text-gray-700">
                                                <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center"><MdDateRange className="w-4 h-4 text-gray-400" /></div>
                                                <span>{activity.activityDate}</span>
                                            </div>
                                            <div className="flex items-center space-x-3 text-sm font-semibold text-gray-700">
                                                <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center"><MdAccessTime className="w-4 h-4 text-gray-400" /></div>
                                                <span>{activity.durationHours} hrs</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-6 mb-6">
                                            <p className="text-[10px] uppercase font-black text-indigo-600 tracking-widest">Added Cost</p>
                                            <p className="text-xl font-black text-gray-900 flex items-center"><IndianRupee className="w-4 h-4 mr-0.5" /> {(activity.costs || 0).toLocaleString('en-IN')}</p>
                                        </div>
                                        <button onClick={() => toggleActivitySelection(activity)} className={`mt-auto w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-colors flex items-center justify-center ${isSelected ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-indigo-100 hover:bg-indigo-600 text-indigo-700 hover:text-white'}`}>
                                            {isSelected ? 'Activity Added' : 'Add Activity'}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TripDetail;
