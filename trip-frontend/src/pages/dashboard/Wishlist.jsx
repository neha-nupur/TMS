import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Heart, Loader2, MapPin, Calendar, IndianRupee,
    Trash2, ArrowRight, Sparkles, Star
} from 'lucide-react';
import { fetchTrips } from '../../services/api';

const Wishlist = () => {
    const navigate = useNavigate();
    const [wishlistIds, setWishlistIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('voyagerWishlist')) || [];
        } catch { return []; }
    });
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadWishlistTrips = async () => {
            try {
                setLoading(true);
                if (wishlistIds.length === 0) { setLoading(false); return; }
                const allTrips = await fetchTrips();
                setTrips(allTrips.filter(t => wishlistIds.includes(t.tripId)));
            } catch (err) {
                console.error('Failed to load wishlist:', err);
            } finally {
                setLoading(false);
            }
        };
        loadWishlistTrips();
    }, [wishlistIds]);

    const removeFromWishlist = (tripId) => {
        const updated = wishlistIds.filter(id => id !== tripId);
        setWishlistIds(updated);
        setTrips(prev => prev.filter(t => t.tripId !== tripId));
        localStorage.setItem('voyagerWishlist', JSON.stringify(updated));
    };

    const clearAll = () => {
        setWishlistIds([]);
        setTrips([]);
        localStorage.removeItem('voyagerWishlist');
    };

    return (
        <div className="space-y-10 pb-10">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-5xl font-black text-gray-900 tracking-tight leading-none mb-3">
                        My <span className="text-[#0A66C2] italic">Wishlist</span>
                    </h1>
                    <p className="text-gray-400 font-medium text-lg">
                        Trips you've saved for later — {trips.length} {trips.length === 1 ? 'destination' : 'destinations'} saved.
                    </p>
                </div>
                {trips.length > 0 && (
                    <button
                        onClick={clearAll}
                        className="flex items-center gap-2 text-[10px] font-black text-red-400 uppercase tracking-widest hover:text-red-600 border border-red-100 hover:border-red-300 px-5 py-2.5 rounded-2xl transition-all"
                    >
                        <Trash2 size={12} /> Clear All
                    </button>
                )}
            </div>

            {/* Info Banner */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-100 rounded-[2rem] p-6 flex items-start gap-4">
                <div className="w-10 h-10 bg-[#0A66C2] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-200">
                    <Heart className="w-5 h-5 text-white" />
                </div>
                <div>
                    <p className="text-sm font-black text-gray-900 mb-1">How to add trips to your wishlist</p>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                        Browse our <span className="text-[#0A66C2] font-bold cursor-pointer hover:underline" onClick={() => navigate('/trips')}>Trips page</span> and click the <Heart className="w-3 h-3 inline text-red-400 fill-red-400" /> heart icon on any trip card to save it here. Your wishlist is saved locally on this device.
                    </p>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border border-dashed border-gray-200">
                    <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading wishlist...</p>
                </div>
            ) : trips.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border border-dashed border-gray-200 text-center px-6">
                    <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                        <Heart className="w-10 h-10 text-red-300" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-2">Your wishlist is empty</h3>
                    <p className="text-gray-400 text-sm mb-8 max-w-xs">
                        Save trips you love and come back to book them later.
                    </p>
                    <button
                        onClick={() => navigate('/trips')}
                        className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-colors shadow-lg shadow-blue-100 flex items-center gap-2"
                    >
                        <Sparkles className="w-4 h-4" /> Explore Trips
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {trips.map(trip => (
                        <div
                            key={trip.tripId}
                            className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 group relative"
                        >
                            {/* Trip Image */}
                            <div className="h-52 overflow-hidden relative">
                                <img
                                    src={trip.image || 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=600'}
                                    alt={trip.tripTitle}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    onError={e => e.target.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=600'}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />

                                {/* Remove button */}
                                <button
                                    onClick={() => removeFromWishlist(trip.tripId)}
                                    className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-red-50 hover:text-red-500 transition-all group/btn"
                                    title="Remove from wishlist"
                                >
                                    <Heart className="w-4 h-4 text-red-500 fill-red-500 group-hover/btn:fill-none" />
                                </button>

                                {/* Category badge */}
                                {trip.category && (
                                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                                        {trip.category}
                                    </div>
                                )}
                            </div>

                            {/* Card Body */}
                            <div className="p-7">
                                <h3 className="text-xl font-black text-gray-900 mb-2 line-clamp-1">{trip.tripTitle}</h3>
                                <div className="flex items-center gap-3 text-xs text-gray-500 font-semibold mb-5">
                                    <span className="flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5 text-[#0A66C2]" />
                                        {trip.destination}
                                    </span>
                                    {(trip.startDate || trip.endDate) && (
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3.5 h-3.5 text-[#0A66C2]" />
                                            {trip.startDate} → {trip.endDate}
                                        </span>
                                    )}
                                </div>

                                {/* Rating placeholder */}
                                <div className="flex items-center gap-1 mb-5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3.5 h-3.5 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`} />
                                    ))}
                                    <span className="text-[10px] font-bold text-gray-400 ml-1">4.0 rating</span>
                                </div>

                                <div className="flex items-center justify-between pt-5 border-t border-gray-50">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Starting from</p>
                                        <p className="text-2xl font-black text-gray-900 flex items-center">
                                            <IndianRupee className="w-4 h-4" />{(parseFloat(trip.price || 0)).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/trip/${trip.tripId}`)}
                                        className="bg-gray-900 text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-[#0A66C2] transition-all shadow-lg shadow-gray-200 flex items-center gap-2 group/cta"
                                    >
                                        View Trip
                                        <ArrowRight className="w-3.5 h-3.5 group-hover/cta:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
