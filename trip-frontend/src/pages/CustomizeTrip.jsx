import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  fetchTripById, 
  fetchHotels, 
  fetchFood, 
  fetchActivities, 
  fetchTransports,
  createHotel,
  createFood,
  createTransport,
  createActivity,
  createExpense,
  updateBooking,
  createPayment
} from '../services/api';
import { getAssetImage, getFoodImage, fallbackImage } from '../services/assetHydration';
import { 
  BedDouble, 
  UtensilsCrossed, 
  Car, 
  Flag, 
  ChevronRight, 
  CheckCircle2, 
  Loader2, 
  ArrowLeft,
  MapPin,
  Star,
  IndianRupee,
  Clock,
  Calendar,
  CreditCard,
  Wallet,
  Building2,
  AlertCircle
} from 'lucide-react';
import PlannerLayout from '../components/PlannerLayout';

const CustomizeTrip = () => {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('hotels');

    // Data states
    const [hotels, setHotels] = useState([]);
    const [foodItems, setFoodItems] = useState([]);
    const [activities, setActivities] = useState([]);
    const [transports, setTransports] = useState([]);

    // Selection states (for UI feedback)
    const [selections, setSelections] = useState({
        hotel: null,
        food: [],
        activities: [],
        transport: null
    });

    // Loading states for individual saves
    const [saving, setSaving] = useState(null);

    useEffect(() => {
        const loadAllData = async () => {
            try {
                setLoading(true);
                const [tripData, hotelsData, foodData, activitiesData, transportsData] = await Promise.all([
                    fetchTripById(tripId),
                    fetchHotels(),
                    fetchFood(),
                    fetchActivities(),
                    fetchTransports()
                ]);

                setTrip(tripData);
                setHotels(hotelsData.filter(h => h.trip?.tripId === parseInt(tripId)));
                setFoodItems(foodData.filter(f => f.trip?.tripId === parseInt(tripId)));
                setActivities(activitiesData.filter(a => a.trip?.tripId === parseInt(tripId)));
                setTransports(transportsData.filter(t => t.trip?.tripId === parseInt(tripId)));
            } catch (err) {
                console.error('Failed to load customization data:', err);
            } finally {
                setLoading(false);
            }
        };

        if (tripId) loadAllData();
    }, [tripId]);

    const handleSelect = async (type, item) => {
        setSaving(item.hotelId || item.foodId || item.activityId || item.transportId);
        try {
            let payload = { trip: { tripId: parseInt(tripId) } };
            
            if (type === 'hotel') {
                payload = {
                    ...payload,
                    hotelName: item.hotelName,
                    city: item.city,
                    address: item.address,
                    starRating: item.starRating,
                    costPerNight: item.costPerNight,
                    totalDays: 1, // Defaulting to 1 day for now
                    totalHotelCost: item.costPerNight
                };
                await createHotel(payload);
                setSelections(prev => ({ ...prev, hotel: item }));
            } else if (type === 'food') {
                payload = {
                    ...payload,
                    foodType: item.foodType,
                    restaurantName: item.restaurantName,
                    mealDate: item.mealDate || new Date().toISOString().split('T')[0],
                    cuisineType: item.cuisineType,
                    cost: item.cost
                };
                await createFood(payload);
                setSelections(prev => ({ ...prev, food: [...prev.food, item] }));
            } else if (type === 'transport') {
                payload = {
                    ...payload,
                    transportMode: item.transportMode,
                    providerName: item.providerName,
                    vehicleNumber: item.vehicleNumber || 'UK-XX-0000',
                    departureTime: item.departureTime,
                    arrivalTime: item.arrivalTime,
                    cost: item.cost
                };
                await createTransport(payload);
                setSelections(prev => ({ ...prev, transport: item }));
            } else if (type === 'activity') {
                payload = {
                    ...payload,
                    activityName: item.activityName,
                    location: item.location,
                    activityDate: item.activityDate || new Date().toISOString().split('T')[0],
                    durationHours: item.durationHours,
                    costs: item.costs,
                    bookingStatus: "BOOKED"
                };
                await createActivity(payload);
                setSelections(prev => ({ ...prev, activities: [...prev.activities, item] }));
            }
        } catch (err) {
            console.error(`Failed to save ${type} selection:`, err);
        } finally {
            setSaving(null);
        }
    };

    const [ps, setPS] = useState({ method: 'upi', upiId: '', processing: false, error: null });

    const handleFinish = async () => {
        setLoading(true);
        try {
            const hCost = parseFloat(selections.hotel?.costPerNight || 0);
            const fCost = selections.food.reduce((acc, curr) => acc + parseFloat(curr.cost || 0), 0);
            const aCost = selections.activities.reduce((acc, curr) => acc + parseFloat(curr.costs || 0), 0);
            const tCost = parseFloat(selections.transport?.cost || 0);
            const total = hCost + fCost + aCost + tCost;

            const expensePayload = {
                trip: { tripId: parseInt(tripId) },
                hotelCost: hCost,
                foodCost: fCost,
                transportCost: tCost,
                miscellaneousCost: 0,
                totalCost: total,
                lastUpdated: new Date().toISOString()
            };

            console.log("Saving Expenses:", expensePayload);
            await createExpense(expensePayload);
            setActiveTab('review');
        } catch (err) {
            console.error('Failed to save expenses:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCompletePayment = async () => {
        setPS(prev => ({ ...prev, processing: true, error: null }));
        try {
            const hCost = parseFloat(selections.hotel?.costPerNight || 0);
            const fCost = selections.food.reduce((acc, curr) => acc + parseFloat(curr.cost || 0), 0);
            const aCost = selections.activities.reduce((acc, curr) => acc + parseFloat(curr.costs || 0), 0);
            const tCost = parseFloat(selections.transport?.cost || 0);
            const grandTotal = parseFloat(trip?.price || 0) + hCost + fCost + aCost + tCost;

            await createPayment({
                trip: { tripId: parseInt(tripId) },
                paymentMethod: ps.method.toUpperCase(),
                paymentStatus: 'SUCCESS',
                paymentDate: new Date().toISOString().split('T')[0],
                amount: grandTotal,
                refund: 0
            });
            
            const pendingBookingId = localStorage.getItem('pendingBookingId');
            if (pendingBookingId) {
                await updateBooking(pendingBookingId, { bookingStatus: 'CONFIRMED' });
                localStorage.removeItem('pendingBookingId');
            }

            localStorage.removeItem('selectedHotel');
            localStorage.removeItem('selectedFoodItems');
            localStorage.removeItem('selectedActivities');
            
            setPS(prev => ({ ...prev, processing: false }));
            navigate('/dashboard');
        } catch (err) {
            console.error('Payment failed:', err);
            setPS(prev => ({ 
                ...prev, 
                processing: false, 
                error: err.response?.data?.message || 'Payment could not be processed.' 
            }));
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Preparing Customization Hub...</p>
        </div>
    );

    const tabs = [
        { id: 'hotels', label: 'Hotels', icon: <BedDouble className="w-4 h-4" /> },
        { id: 'food', label: 'Food', icon: <UtensilsCrossed className="w-4 h-4" /> },
        { id: 'transport', label: 'Transport', icon: <Car className="w-4 h-4" /> },
        { id: 'activities', label: 'Activities', icon: <Flag className="w-4 h-4" /> }
    ];

    return (
        <PlannerLayout currentStep={activeTab}>
            {/* Header */}
            <div className="flex flex-col mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center text-[10px] font-black text-gray-400 hover:text-[#0A66C2] uppercase tracking-widest mb-6 transition-colors w-fit"
                >
                    <ArrowLeft className="w-3 h-3 mr-2" /> Back to Details
                </button>
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
                    Customize Your <span className="text-[#0A66C2] italic">Adventure</span>
                </h1>
                <p className="text-gray-500 font-medium mt-2 text-lg">Personalize every detail of your trip to {trip?.destination}</p>
            </div>

            {/* Content Area */}
            <div className="min-h-[500px]">
                {activeTab === 'hotels' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {hotels.length > 0 ? hotels.map(hotel => (
                            <SelectionCard 
                                key={hotel.hotelId}
                                title={hotel.hotelName}
                                subtitle={hotel.city}
                                price={hotel.costPerNight}
                                unit="per night"
                                icon={<BedDouble className="w-5 h-5" />}
                                onSelect={() => handleSelect('hotel', hotel)}
                                isSelected={selections.hotel?.hotelId === hotel.hotelId}
                                isSaving={saving === hotel.hotelId}
                                image={getAssetImage('hotels', hotel.hotelId)}
                                details={[
                                    { icon: <Star className="w-3 h-3 text-amber-400 fill-amber-400" />, text: `${hotel.starRating ?? 'N/A'} Stars` },
                                    { icon: <MapPin className="w-3 h-3 text-gray-400" />, text: hotel.address ?? 'N/A' }
                                ]}
                            />
                        )) : <EmptyState type="Hotels" />}
                        <div className="col-span-full flex justify-end mt-12 border-t border-gray-100 pt-8">
                            <button 
                                onClick={() => setActiveTab('food')}
                                className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-all flex items-center group shadow-xl shadow-blue-100"
                            >
                                Continue to Dining Options <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'food' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {foodItems.length > 0 ? foodItems.map(food => (
                            <SelectionCard 
                                key={food.foodId}
                                title={food.restaurantName}
                                subtitle={food.cuisineType}
                                price={food.cost}
                                unit="per meal"
                                icon={<UtensilsCrossed className="w-5 h-5 text-orange-500" />}
                                onSelect={() => handleSelect('food', food)}
                                isSelected={selections.food.some(f => f.foodId === food.foodId)}
                                isSaving={saving === food.foodId}
                                image={getFoodImage(food.cuisineType, food.foodType, food.foodId)}
                                details={[
                                    { icon: <Clock className="w-3 h-3 text-gray-400" />, text: food.foodType ?? 'N/A' },
                                    { icon: <Calendar className="w-3 h-3 text-gray-400" />, text: food.mealDate ?? 'N/A' }
                                ]}
                            />
                        )) : <EmptyState type="Dining Options" />}
                        <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                            <button 
                                onClick={() => setActiveTab('hotels')}
                                className="text-gray-400 hover:text-gray-900 font-bold text-[10px] uppercase tracking-widest"
                            >
                                Back to Hotels
                            </button>
                            <button 
                                onClick={() => setActiveTab('transport')}
                                className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-all flex items-center group shadow-xl shadow-blue-100"
                            >
                                Continue to Transport <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'transport' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {transports.length > 0 ? transports.map(t => (
                            <SelectionCard 
                                key={t.transportId}
                                title={t.providerName}
                                subtitle={t.transportMode}
                                price={t.cost}
                                unit="total"
                                icon={<Car className="w-5 h-5 text-emerald-500" />}
                                onSelect={() => handleSelect('transport', t)}
                                isSelected={selections.transport?.transportId === t.transportId}
                                isSaving={saving === t.transportId}
                                image={getAssetImage('transport', t.transportId)}
                                details={[
                                    { icon: <Clock className="w-3 h-3 text-gray-400" />, text: 'Scheduled' }
                                ]}
                            />
                        )) : <EmptyState type="Transport" />}
                        <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                            <button 
                                onClick={() => setActiveTab('food')}
                                className="text-gray-400 hover:text-gray-900 font-bold text-[10px] uppercase tracking-widest"
                            >
                                Back to Food
                            </button>
                            <button 
                                onClick={() => setActiveTab('activities')}
                                className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-all flex items-center group shadow-xl shadow-blue-100"
                            >
                                Continue to Activities <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'activities' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {activities.length > 0 ? activities.map(act => (
                            <SelectionCard 
                                key={act.activityId}
                                title={act.activityName}
                                subtitle={act.location}
                                price={act.costs}
                                unit="total"
                                icon={<Flag className="w-5 h-5 text-indigo-500" />}
                                onSelect={() => handleSelect('activity', act)}
                                isSelected={selections.activities.some(a => a.activityId === act.activityId)}
                                isSaving={saving === act.activityId}
                                image={getAssetImage('activities', act.activityId)}
                                details={[
                                    { icon: <Clock className="w-3 h-3 text-gray-400" />, text: `${act.durationHours ?? 'N/A'} Hours` },
                                    { icon: <Calendar className="w-3 h-3 text-gray-400" />, text: act.activityDate ?? 'N/A' }
                                ]}
                            />
                        )) : <EmptyState type="Activities" />}
                        <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                            <button 
                                onClick={() => setActiveTab('transport')}
                                className="text-gray-400 hover:text-gray-900 font-bold text-[10px] uppercase tracking-widest"
                            >
                                Back to Transport
                            </button>
                            <button 
                                onClick={handleFinish}
                                className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-[#0A66C2] transition-all flex items-center group shadow-xl shadow-gray-200"
                            >
                                Review Plan & Expenses <CheckCircle2 className="w-4 h-4 ml-2" />
                            </button>
                        </div>
                    </div>
                )}
                {activeTab === 'review' && (() => {
                    const hCost = parseFloat(selections.hotel?.costPerNight || 0);
                    const fCost = selections.food.reduce((acc, curr) => acc + parseFloat(curr.cost || 0), 0);
                    const aCost = selections.activities.reduce((acc, curr) => acc + parseFloat(curr.costs || 0), 0);
                    const tCost = parseFloat(selections.transport?.cost || 0);
                    const grandTotal = parseFloat(trip?.price || 0) + hCost + fCost + aCost + tCost;

                    return (
                        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm">
                                <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" /> Final Plan & Cost Review
                                </h2>
                                
                                <div className="space-y-4">
                                    {/* Base Trip */}
                                    <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                        <span className="flex items-center"><Flag className="w-4 h-4 mr-3 text-gray-400" /> Base Trip Package</span>
                                        <span>₹{(trip?.price || 0).toLocaleString('en-IN')}</span>
                                    </div>

                                    {/* Hotel */}
                                    {selections.hotel && (
                                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><BedDouble className="w-4 h-4 mr-3 text-blue-500" /> Hotel: {selections.hotel.hotelName}</span>
                                            <span className="text-blue-600">+₹{hCost.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}

                                    {/* Transport */}
                                    {selections.transport && (
                                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><Car className="w-4 h-4 mr-3 text-emerald-500" /> Transport: {selections.transport.providerName}</span>
                                            <span className="text-emerald-600">+₹{tCost.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}

                                    {/* Food */}
                                    {selections.food.map(f => (
                                        <div key={f.foodId} className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><UtensilsCrossed className="w-4 h-4 mr-3 text-orange-500" /> Dining: {f.restaurantName}</span>
                                            <span className="text-orange-600">+₹{parseFloat(f.cost || 0).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}

                                    {/* Activities */}
                                    {selections.activities.map(a => (
                                        <div key={a.activityId} className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><Star className="w-4 h-4 mr-3 text-indigo-500" /> Activity: {a.activityName}</span>
                                            <span className="text-indigo-600">+₹{parseFloat(a.costs || 0).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8 flex justify-between items-center bg-gray-50 px-6 py-4 rounded-2xl border border-gray-200">
                                    <span className="text-sm font-black text-gray-500 uppercase tracking-widest">Grand Total</span>
                                    <span className="text-3xl font-black text-[#0A66C2] flex items-center">
                                        <IndianRupee className="w-6 h-6 mr-1" />{grandTotal.toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-between mt-8 border-t border-gray-100 pt-8">
                                <button 
                                    onClick={() => setActiveTab('activities')}
                                    className="text-gray-400 hover:text-gray-900 font-bold text-[10px] uppercase tracking-widest"
                                >
                                    Back to Activities
                                </button>
                                <button 
                                    onClick={() => setActiveTab('payment')}
                                    className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-[#004182] transition-all flex items-center group shadow-xl shadow-blue-100"
                                >
                                    Proceed to Checkout <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                                </button>
                            </div>
                        </div>
                    );
                })()}

                {activeTab === 'payment' && (
                    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm">
                            <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                <CreditCard className="w-6 h-6 text-blue-500" /> Secure Payment
                            </h2>

                            <div className="space-y-8">
                                {/* Details Copied from DashboardHome */}
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4">Payment Method</p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[
                                            { id: 'card', label: 'Credit Card', icon: <CreditCard className="w-5 h-5" /> },
                                            { id: 'upi', label: 'UPI / QR', icon: <Wallet className="w-5 h-5" /> },
                                            { id: 'bank', label: 'Net Banking', icon: <Building2 className="w-5 h-5" /> },
                                        ].map(method => (
                                            <button
                                                key={method.id}
                                                onClick={() => setPS(prev => ({ ...prev, method: method.id }))}
                                                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all font-bold ${
                                                    ps.method === method.id
                                                    ? 'border-[#0A66C2] bg-white text-[#0A66C2] shadow-lg shadow-blue-50'
                                                    : 'border-gray-100 bg-gray-50 text-gray-400 hover:border-blue-200 hover:text-blue-600'
                                                }`}
                                            >
                                                {method.icon}
                                                <span className="text-sm font-black">{method.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {ps.method === 'card' && (
                                    <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[3rem] -translate-x-10 -translate-y-10"></div>
                                        <div className="flex justify-between items-start mb-10 relative z-10">
                                            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-50">Voyager Corporate Card</p>
                                            <CreditCard className="w-8 h-8 opacity-40" />
                                        </div>
                                        <p className="text-3xl font-black tracking-[0.2em] mb-8 font-mono opacity-80 relative z-10">4111 1111 1111 1111</p>
                                    </div>
                                )}

                                {ps.method === 'upi' && (
                                    <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-4">Enter Virtual Payment Address</p>
                                        <input
                                            type="text"
                                            value={ps.upiId}
                                            onChange={e => setPS(prev => ({ ...prev, upiId: e.target.value }))}
                                            placeholder="e.g. name@okhdfc"
                                            className="w-full border-2 border-gray-200 rounded-2xl px-6 py-4 text-sm font-semibold text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0A66C2] focus:ring-4 focus:ring-blue-50 transition-all"
                                        />
                                    </div>
                                )}

                                {ps.method === 'bank' && (
                                    <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200 text-center">
                                        <Building2 className="w-12 h-12 text-[#0A66C2] mx-auto mb-4" />
                                        <p className="text-lg font-black text-gray-900 mb-2">Net Banking Portal</p>
                                        <p className="text-sm text-gray-500">You will be securely redirected to your bank's portal.</p>
                                    </div>
                                )}

                                {ps.error && (
                                    <div className="flex items-start gap-3 bg-red-50 border-l-4 border-red-500 px-6 py-4 rounded-r-2xl">
                                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                        <p className="text-sm font-bold text-red-700">{ps.error}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-between mt-8 border-t border-gray-100 pt-8">
                            <button 
                                onClick={() => setActiveTab('review')}
                                className="text-gray-400 hover:text-gray-900 font-bold text-[10px] uppercase tracking-widest"
                            >
                                Back to Review
                            </button>
                            <button 
                                onClick={handleCompletePayment}
                                disabled={ps.processing}
                                className="bg-[#0A66C2] hover:bg-[#004182] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 disabled:opacity-60 shadow-xl shadow-blue-100 w-full sm:w-auto"
                            >
                                {ps.processing 
                                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> 
                                    : <>Confirm & Pay <CheckCircle2 className="w-4 h-4" /></>
                                }
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </PlannerLayout>
    );
};

const SelectionCard = ({ title, subtitle, price, unit, icon, onSelect, isSelected, isSaving, details, image }) => (
    <div className={`bg-white rounded-[2rem] p-7 border-2 transition-all duration-500 group relative overflow-hidden ${isSelected ? 'border-emerald-500 shadow-xl shadow-emerald-50/50' : 'border-gray-100 hover:border-blue-100 hover:shadow-2xl hover:shadow-blue-50 hover:-translate-y-1'}`}>
        <div className="h-40 -mx-7 -mt-7 mb-6 overflow-hidden relative">
            <img 
                src={image ?? fallbackImage} 
                alt={title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                onError={(e) => e.target.src = fallbackImage}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent" />
        </div>

        <div className="flex justify-between items-start mb-6">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${isSelected ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                {icon}
            </div>
            {isSelected && <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1"><CheckCircle2 className="w-2.5 h-2.5" /> Selected</div>}
        </div>
        
        <h3 className="text-xl font-black text-gray-900 mb-1 line-clamp-1">{title}</h3>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">{subtitle}</p>
        
        <div className="space-y-2 mb-8">
            {details.map((detail, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] font-bold text-gray-500">
                    {detail.icon} <span>{detail.text}</span>
                </div>
            ))}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
            <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Investment</p>
                <div className="flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900 flex items-center"><IndianRupee className="w-3 h-3" />{(parseFloat(price ?? 0)).toLocaleString()}</span>
                    <span className="text-[9px] font-bold text-gray-400">/{unit}</span>
                </div>
            </div>
            <button 
                onClick={onSelect}
                disabled={isSelected || isSaving}
                className={`px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${
                    isSelected 
                    ? 'bg-emerald-50 text-emerald-600 cursor-default' 
                    : 'bg-gray-900 text-white hover:bg-blue-600 shadow-lg shadow-gray-200 hover:shadow-blue-100 active:scale-95'
                }`}
            >
                {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : isSelected ? 'Confirmed' : 'Select'}
            </button>
        </div>
    </div>
);

const EmptyState = ({ type }) => (
    <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-[3rem] border border-dashed border-gray-200">
        <Loader2 className="w-8 h-8 text-gray-200 mb-4" />
        <h3 className="text-lg font-bold text-gray-700">No {type} Available</h3>
        <p className="text-gray-400 text-sm">No specific {type.toLowerCase()} found for this trip.</p>
    </div>
);

export default CustomizeTrip;
