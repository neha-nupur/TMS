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
  AlertCircle,
  Users
} from 'lucide-react';
import PlannerLayout from '../components/PlannerLayout';

const CustomizeTrip = () => {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('destination');

    // Data states
    const [hotels, setHotels] = useState([]);
    const [foodItems, setFoodItems] = useState([]);
    const [activities, setActivities] = useState([]);
    const [transports, setTransports] = useState([]);

    // Selection states
    const [selections, setSelections] = useState({
        startDate: '',
        endDate: '',
        adults: 1,
        children: 0,
        contactName: '',
        contactPhone: '',
        contactEmail: '',
        specialRequests: '',
        hotel: null, // { ...hotelData, roomClass: 'standard', airportPickup: false }
        food: [], // Array of { ...foodData, mealPlan: 'standard', dietary: [] }
        activities: [], // Array of { ...activityData, slot: 'morning', participantCount: 1 }
        transport: null // { ...transportData, pickupLoc: '', pickupTime: '09:00', luggageAddon: false }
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

                const userData = localStorage.getItem('loggedInUser');
                let userName = '';
                let userEmail = '';
                if (userData) {
                    const user = JSON.parse(userData);
                    userName = user.fullName || '';
                    userEmail = user.email || '';
                }

                setSelections(prev => ({
                    ...prev,
                    startDate: tripData.startDate || prev.startDate,
                    endDate: tripData.endDate || prev.endDate,
                    contactName: userName || prev.contactName,
                    contactEmail: userEmail || prev.contactEmail
                }));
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
                const roomClass = selections.hotel?.hotelId === item.hotelId ? selections.hotel.roomClass : 'standard';
                const airportPickup = selections.hotel?.hotelId === item.hotelId ? selections.hotel.airportPickup : false;
                
                const stayNights = selections.startDate && selections.endDate 
                    ? Math.max(1, Math.ceil((new Date(selections.endDate) - new Date(selections.startDate)) / 86400000)) 
                    : 1;
                
                let nightPrice = parseFloat(item.costPerNight || 0);
                if (roomClass === 'deluxe') nightPrice += 2500;
                else if (roomClass === 'suite') nightPrice += 5000;
                
                const totalHotelCost = (nightPrice * stayNights) + (airportPickup ? 1200 : 0);

                payload = {
                    ...payload,
                    hotelName: item.hotelName + (roomClass !== 'standard' ? ` (${roomClass.toUpperCase()})` : ''),
                    city: item.city,
                    address: item.address,
                    starRating: item.starRating,
                    costPerNight: nightPrice,
                    totalDays: stayNights,
                    totalHotelCost: totalHotelCost
                };
                await createHotel(payload);
                setSelections(prev => ({ 
                    ...prev, 
                    hotel: { ...item, roomClass, airportPickup } 
                }));
            } else if (type === 'food') {
                const selFood = selections.food.find(f => f.foodId === item.foodId);
                const mealPlan = selFood?.mealPlan || 'standard';
                const dietary = selFood?.dietary || [];
                
                const stayNights = selections.startDate && selections.endDate 
                    ? Math.max(1, Math.ceil((new Date(selections.endDate) - new Date(selections.startDate)) / 86400000)) 
                    : 1;
                const travelerCount = selections.adults + selections.children;
                
                let mealCost = parseFloat(item.cost || 0);
                if (mealPlan === 'half-board') mealCost += 1200;
                else if (mealPlan === 'full-board') mealCost += 2500;
                
                const totalCost = mealCost * travelerCount * stayNights;

                payload = {
                    ...payload,
                    foodType: item.foodType + (dietary.length ? ` [${dietary.join(', ')}]` : ''),
                    restaurantName: item.restaurantName + ` (${mealPlan.toUpperCase()} Plan)`,
                    mealDate: item.mealDate || new Date().toISOString().split('T')[0],
                    cuisineType: item.cuisineType,
                    cost: totalCost
                };
                await createFood(payload);
                setSelections(prev => ({ 
                    ...prev, 
                    food: [...prev.food.filter(f => f.foodId !== item.foodId), { ...item, mealPlan, dietary }] 
                }));
            } else if (type === 'transport') {
                const pickupLoc = selections.transport?.transportId === item.transportId ? selections.transport.pickupLoc : '';
                const pickupTime = selections.transport?.transportId === item.transportId ? selections.transport.pickupTime : '09:00';
                const luggageAddon = selections.transport?.transportId === item.transportId ? selections.transport.luggageAddon : false;
                
                let transportPrice = parseFloat(item.cost || 0) + (luggageAddon ? 500 : 0);

                payload = {
                    ...payload,
                    transportMode: item.transportMode + (luggageAddon ? ' (Premium Luggage)' : ''),
                    providerName: item.providerName + ` (Pickup: ${pickupLoc || 'TBA'} at ${pickupTime || '09:00'})`,
                    vehicleNumber: item.vehicleNumber || 'UK-XX-0000',
                    departureTime: pickupTime,
                    arrivalTime: item.arrivalTime,
                    cost: transportPrice
                };
                await createTransport(payload);
                setSelections(prev => ({ 
                    ...prev, 
                    transport: { ...item, pickupLoc, pickupTime, luggageAddon } 
                }));
            } else if (type === 'activity') {
                const selAct = selections.activities.find(a => a.activityId === item.activityId);
                const slot = selAct?.slot || 'morning';
                const participantCount = selAct?.participantCount || 1;
                
                const totalCost = parseFloat(item.costs || 0) * participantCount;

                payload = {
                    ...payload,
                    activityName: item.activityName + ` (${slot.toUpperCase()})`,
                    location: item.location,
                    activityDate: item.activityDate || new Date().toISOString().split('T')[0],
                    durationHours: item.durationHours,
                    costs: totalCost,
                    bookingStatus: "BOOKED"
                };
                await createActivity(payload);
                setSelections(prev => ({ 
                    ...prev, 
                    activities: [...prev.activities.filter(a => a.activityId !== item.activityId), { ...item, slot, participantCount }] 
                }));
            }
        } catch (err) {
            console.error(`Failed to save ${type} selection:`, err);
        } finally {
            setSaving(null);
        }
    };

    const [ps, setPS] = useState({ method: 'upi', upiId: '', processing: false, error: null });

    const handleFinish = () => {
        setActiveTab('review');
    };

    const handleCompletePayment = async () => {
        setPS(prev => ({ ...prev, processing: true, error: null }));
        try {
            const travelerCount = selections.adults + selections.children;
            const childDiscountCount = selections.children * 0.5;
            const basePrice = parseFloat(trip?.price || 0) * (selections.adults + childDiscountCount);
            
            const stayNights = selections.startDate && selections.endDate 
                ? Math.max(1, Math.ceil((new Date(selections.endDate) - new Date(selections.startDate)) / 86400000)) 
                : 1;

            let hotelCost = 0;
            if (selections.hotel) {
                let nightPrice = parseFloat(selections.hotel.costPerNight || 0);
                if (selections.hotel.roomClass === 'deluxe') nightPrice += 2500;
                else if (selections.hotel.roomClass === 'suite') nightPrice += 5000;
                hotelCost = (nightPrice * stayNights) + (selections.hotel.airportPickup ? 1200 : 0);
            }

            let diningCost = 0;
            selections.food.forEach(f => {
                let mealCost = parseFloat(f.cost || 0);
                if (f.mealPlan === 'half-board') mealCost += 1200;
                if (f.mealPlan === 'full-board') mealCost += 2500;
                diningCost += mealCost * travelerCount * stayNights;
            });

            let transportCost = 0;
            if (selections.transport) {
                transportCost = parseFloat(selections.transport.cost || 0) + (selections.transport.luggageAddon ? 500 : 0);
            }

            let activitiesCost = 0;
            selections.activities.forEach(a => {
                activitiesCost += parseFloat(a.costs || 0) * (a.participantCount || 1);
            });

            const grandTotal = basePrice + hotelCost + diningCost + transportCost + activitiesCost;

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
            }

            localStorage.removeItem('selectedHotel');
            localStorage.removeItem('selectedFoodItems');
            localStorage.removeItem('selectedActivities');
            localStorage.setItem('selectedTrip', JSON.stringify(trip));

            setPS(prev => ({ ...prev, processing: false }));
            navigate('/booking/success', {
                state: {
                    bookingId: pendingBookingId,
                    trip: {
                        ...trip,
                        startDate: selections.startDate || trip.startDate,
                        endDate: selections.endDate || trip.endDate
                    },
                    amount: grandTotal
                }
            });
        } catch (err) {
            console.error('Payment failed:', err);
            setPS(prev => ({
                ...prev,
                processing: false,
                error: err.response?.data?.message || 'Payment could not be processed.'
            }));
        }
    };

    // Calculate Dynamic Subtotals
    const travelerCount = selections.adults + selections.children;
    const childDiscountCount = selections.children * 0.5;
    const basePrice = parseFloat(trip?.price || 0) * (selections.adults + childDiscountCount);
    
    const stayNights = selections.startDate && selections.endDate 
        ? Math.max(1, Math.ceil((new Date(selections.endDate) - new Date(selections.startDate)) / 86400000)) 
        : 1;

    let hotelCost = 0;
    if (selections.hotel) {
        let nightPrice = parseFloat(selections.hotel.costPerNight || 0);
        if (selections.hotel.roomClass === 'deluxe') nightPrice += 2500;
        else if (selections.hotel.roomClass === 'suite') nightPrice += 5000;
        hotelCost = (nightPrice * stayNights) + (selections.hotel.airportPickup ? 1200 : 0);
    }

    let diningCost = 0;
    selections.food.forEach(f => {
        let mealCost = parseFloat(f.cost || 0);
        if (f.mealPlan === 'half-board') mealCost += 1200;
        if (f.mealPlan === 'full-board') mealCost += 2500;
        diningCost += mealCost * travelerCount * stayNights;
    });

    let transportCost = 0;
    if (selections.transport) {
        transportCost = parseFloat(selections.transport.cost || 0) + (selections.transport.luggageAddon ? 500 : 0);
    }

    let activitiesCost = 0;
    selections.activities.forEach(a => {
        activitiesCost += parseFloat(a.costs || 0) * (a.participantCount || 1);
    });

    const grandTotal = basePrice + hotelCost + diningCost + transportCost + activitiesCost;

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
            <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Preparing Customization Hub...</p>
        </div>
    );

    // Dynamic Surcharge Panels inside Selection Cards
    const hotelConfig = (hotelId) => {
        const isSel = selections.hotel?.hotelId === hotelId;
        const currentClass = isSel ? selections.hotel?.roomClass : 'standard';
        const currentPickup = isSel ? selections.hotel?.airportPickup : false;
        
        return (
            <div className="space-y-3 text-xs">
                <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Room Category</label>
                    <select 
                        value={currentClass}
                        onChange={(e) => {
                            const roomClass = e.target.value;
                            if (isSel) {
                                setSelections(prev => ({
                                    ...prev,
                                    hotel: { ...prev.hotel, roomClass }
                                }));
                            } else {
                                const h = hotels.find(x => x.hotelId === hotelId);
                                setSelections(prev => ({
                                    ...prev,
                                    hotel: { ...h, roomClass, airportPickup: currentPickup }
                                }));
                            }
                        }}
                        className="w-full bg-white border border-gray-200 rounded-lg p-2 font-semibold text-gray-700 focus:outline-none"
                    >
                        <option value="standard">Standard Double Room (Included)</option>
                        <option value="deluxe">Deluxe Ocean View (+₹2,500/night)</option>
                        <option value="suite">Executive Suite (+₹5,000/night)</option>
                    </select>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-600">
                    <input 
                        type="checkbox"
                        checked={currentPickup}
                        onChange={(e) => {
                            const airportPickup = e.target.checked;
                            if (isSel) {
                                setSelections(prev => ({
                                    ...prev,
                                    hotel: { ...prev.hotel, airportPickup }
                                }));
                            } else {
                                const h = hotels.find(x => x.hotelId === hotelId);
                                setSelections(prev => ({
                                    ...prev,
                                    hotel: { ...h, roomClass: currentClass, airportPickup }
                                }));
                            }
                        }}
                        className="accent-[#0A66C2] rounded border-gray-300"
                    />
                    <span>Private Airport Pickup (+₹1,200)</span>
                </label>
            </div>
        );
    };

    const foodConfig = (foodId) => {
        const isSel = selections.food.some(f => f.foodId === foodId);
        const selItem = selections.food.find(f => f.foodId === foodId);
        const mealPlan = selItem?.mealPlan || 'standard';
        const dietary = selItem?.dietary || [];

        const handleDietaryToggle = (tag) => {
            const nextDietary = dietary.includes(tag) ? dietary.filter(t => t !== tag) : [...dietary, tag];
            if (isSel) {
                setSelections(prev => ({
                    ...prev,
                    food: prev.food.map(f => f.foodId === foodId ? { ...f, dietary: nextDietary } : f)
                }));
            } else {
                const fItem = foodItems.find(x => x.foodId === foodId);
                setSelections(prev => ({
                    ...prev,
                    food: [...prev.food.filter(f => f.foodId !== foodId), { ...fItem, mealPlan, dietary: nextDietary }]
                }));
            }
        };

        return (
            <div className="space-y-3 text-xs">
                <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Meal Package</label>
                    <select 
                        value={mealPlan}
                        onChange={(e) => {
                            const mPlan = e.target.value;
                            if (isSel) {
                                setSelections(prev => ({
                                    ...prev,
                                    food: prev.food.map(f => f.foodId === foodId ? { ...f, mealPlan: mPlan } : f)
                                }));
                            } else {
                                const fItem = foodItems.find(x => x.foodId === foodId);
                                setSelections(prev => ({
                                    ...prev,
                                    food: [...prev.food.filter(f => f.foodId !== foodId), { ...fItem, mealPlan: mPlan, dietary }]
                                }));
                            }
                        }}
                        className="w-full bg-white border border-gray-200 rounded-lg p-2 font-semibold text-gray-700 focus:outline-none"
                    >
                        <option value="standard">Standard Meal Pack (Included)</option>
                        <option value="half-board">Half Board: Breakfast + Dinner (+₹1,200/day/guest)</option>
                        <option value="full-board">Full Board: All Inclusive (+₹2,500/day/guest)</option>
                    </select>
                </div>
                <div>
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Dietary Preferences</label>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                        {['Veg', 'Vegan', 'Gluten-Free', 'Nut-Free'].map(tag => (
                            <button
                                key={tag}
                                onClick={() => handleDietaryToggle(tag)}
                                className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    dietary.includes(tag) 
                                    ? 'bg-orange-50 border-orange-200 text-orange-600 font-bold'
                                    : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 font-bold'
                                }`}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const transportConfig = (transportId) => {
        const isSel = selections.transport?.transportId === transportId;
        const currentLoc = isSel ? selections.transport?.pickupLoc : '';
        const currentTime = isSel ? selections.transport?.pickupTime : '09:00';
        const currentLuggage = isSel ? selections.transport?.luggageAddon : false;

        const updateTransportField = (field, value) => {
            if (isSel) {
                setSelections(prev => ({
                    ...prev,
                    transport: { ...prev.transport, [field]: value }
                }));
            } else {
                const tItem = transports.find(x => x.transportId === transportId);
                setSelections(prev => ({
                    ...prev,
                    transport: { ...tItem, pickupLoc: currentLoc, pickupTime: currentTime, luggageAddon: currentLuggage, [field]: value }
                }));
            }
        };

        return (
            <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Pickup Location</label>
                        <input 
                            type="text"
                            placeholder="Airport / Station"
                            value={currentLoc}
                            onChange={(e) => updateTransportField('pickupLoc', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-lg p-2 font-semibold text-gray-700 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Pickup Time</label>
                        <select 
                            value={currentTime}
                            onChange={(e) => updateTransportField('pickupTime', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-lg p-2 font-semibold text-gray-700 focus:outline-none"
                        >
                            <option value="09:00">Morning (09:00 AM)</option>
                            <option value="14:00">Afternoon (02:00 PM)</option>
                            <option value="20:00">Evening (08:00 PM)</option>
                        </select>
                    </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-gray-600">
                    <input 
                        type="checkbox"
                        checked={currentLuggage}
                        onChange={(e) => updateTransportField('luggageAddon', e.target.checked)}
                        className="accent-[#0A66C2] rounded border-gray-300"
                    />
                    <span>Extra Luggage Allowance (+₹500)</span>
                </label>
            </div>
        );
    };

    const activityConfig = (activityId) => {
        const isSel = selections.activities.some(a => a.activityId === activityId);
        const selItem = selections.activities.find(a => a.activityId === activityId);
        const slot = selItem?.slot || 'morning';
        const participantCount = selItem?.participantCount || 1;
        const maxCapacity = selections.adults + selections.children;

        const updateActivityField = (field, value) => {
            if (isSel) {
                setSelections(prev => ({
                    ...prev,
                    activities: prev.activities.map(a => a.activityId === activityId ? { ...a, [field]: value } : a)
                }));
            } else {
                const aItem = activities.find(x => x.activityId === activityId);
                setSelections(prev => ({
                    ...prev,
                    activities: [...prev.activities.filter(a => a.activityId !== activityId), { ...aItem, slot, participantCount, [field]: value }]
                }));
            }
        };

        return (
            <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Select Slot</label>
                        <select 
                            value={slot}
                            onChange={(e) => updateActivityField('slot', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-lg p-2 font-semibold text-gray-700 focus:outline-none"
                        >
                            <option value="morning">Morning Slot</option>
                            <option value="afternoon">Afternoon Slot</option>
                            <option value="evening">Evening Slot</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 block mb-1">Participants</label>
                        <div className="flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                            <button 
                                onClick={() => updateActivityField('participantCount', Math.max(1, participantCount - 1))}
                                className="px-2.5 py-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 font-bold"
                            >
                                -
                            </button>
                            <span className="flex-1 text-center font-bold">{participantCount}</span>
                            <button 
                                onClick={() => updateActivityField('participantCount', Math.min(maxCapacity, participantCount + 1))}
                                className="px-2.5 py-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 font-bold"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // SUB-COMPONENTS FOR EACH STEP
    const renderDestinationForm = () => (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Destination Preview Card */}
            <div className="relative rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm h-64">
                <img 
                    src={trip?.image || 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=800'} 
                    alt={trip?.tripTitle}
                    className="w-full h-full object-cover animate-pulse-slow"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                    <span className="bg-[#0A66C2] text-white text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md shadow-sm mb-2 inline-block">
                        {trip?.tripType || 'Premium Package'}
                    </span>
                    <h2 className="text-3xl font-black tracking-tight">{trip?.tripTitle}</h2>
                    <p className="text-gray-300 font-medium text-xs flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-[#0A66C2] fill-[#0A66C2]" /> {trip?.destination}
                    </p>
                </div>
            </div>

            {/* Travel Form */}
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                <h3 className="text-lg font-black text-gray-900 border-b border-gray-50 pb-4">Define Travel Window & Party</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Start Date */}
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Check-in Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="date"
                                value={selections.startDate}
                                onChange={e => setSelections(prev => ({ ...prev, startDate: e.target.value }))}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
                            />
                        </div>
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Check-out Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="date"
                                value={selections.endDate}
                                onChange={e => setSelections(prev => ({ ...prev, endDate: e.target.value }))}
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    {/* Adults */}
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Adults (12+ yrs)</label>
                        <div className="flex items-center border border-gray-100 rounded-xl bg-gray-50 overflow-hidden">
                            <button 
                                onClick={() => setSelections(prev => ({ ...prev, adults: Math.max(1, prev.adults - 1) }))}
                                className="px-4 py-3 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors font-black text-lg"
                            >
                                -
                            </button>
                            <span className="flex-1 text-center font-black text-sm text-gray-800">{selections.adults}</span>
                            <button 
                                onClick={() => setSelections(prev => ({ ...prev, adults: prev.adults + 1 }))}
                                className="px-4 py-3 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors font-black text-lg"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Children */}
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Children (2-11 yrs)</label>
                        <div className="flex items-center border border-gray-100 rounded-xl bg-gray-50 overflow-hidden">
                            <button 
                                onClick={() => setSelections(prev => ({ ...prev, children: Math.max(0, prev.children - 1) }))}
                                className="px-4 py-3 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors font-black text-lg"
                            >
                                -
                            </button>
                            <span className="flex-1 text-center font-black text-sm text-gray-800">{selections.children}</span>
                            <button 
                                onClick={() => setSelections(prev => ({ ...prev, children: prev.children + 1 }))}
                                className="px-4 py-3 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors font-black text-lg"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Details */}
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
                <h3 className="text-lg font-black text-gray-900 border-b border-gray-50 pb-4">Passenger Contact Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Full Name</label>
                        <input 
                            type="text"
                            placeholder="John Doe"
                            value={selections.contactName}
                            onChange={e => setSelections(prev => ({ ...prev, contactName: e.target.value }))}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Phone Number</label>
                        <input 
                            type="tel"
                            placeholder="+91 XXXXX XXXXX"
                            value={selections.contactPhone}
                            onChange={e => setSelections(prev => ({ ...prev, contactPhone: e.target.value }))}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Email Address</label>
                        <input 
                            type="email"
                            placeholder="name@domain.com"
                            value={selections.contactEmail}
                            onChange={e => setSelections(prev => ({ ...prev, contactEmail: e.target.value }))}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all"
                        />
                    </div>
                </div>

                <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-2 font-bold">Special Accommodation Requirements</label>
                    <textarea 
                        rows="3"
                        placeholder="E.g., Wheelchair accessibility, smoking room preference, late check-in..."
                        value={selections.specialRequests}
                        onChange={e => setSelections(prev => ({ ...prev, specialRequests: e.target.value }))}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-[#0A66C2] focus:bg-white transition-all resize-none"
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-4">
                <button 
                    onClick={() => setActiveTab('hotels')}
                    className="bg-[#0A66C2] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-[#004182] transition-all flex items-center group shadow-xl shadow-blue-100 active:scale-95"
                >
                    Continue to Accommodations <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1" />
                </button>
            </div>
        </div>
    );

    const renderLivePricingSidebar = () => (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-7 sticky top-28 space-y-6 max-h-[85vh] overflow-y-auto font-inter">
            <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-1">Price Summary</h3>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Real-time Customization Ledger</p>
            </div>

            <div className="space-y-4 border-t border-b border-gray-50 py-5">
                {/* Base Package */}
                <div className="flex justify-between items-start text-xs font-bold text-gray-700">
                    <div>
                        <p>Base Trip Package</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">{travelerCount} Travelers ({selections.adults} Ad, {selections.children} Ch)</p>
                    </div>
                    <span className="font-black text-gray-900">₹{basePrice.toLocaleString('en-IN')}</span>
                </div>

                {/* Stays */}
                {selections.hotel && (
                    <div className="flex justify-between items-start text-xs font-bold text-gray-700">
                        <div>
                            <p className="text-blue-600">Hotel Accommodation</p>
                            <p className="text-[9px] text-gray-400 mt-0.5">{selections.hotel.hotelName} ({selections.hotel.roomClass?.toUpperCase()})</p>
                            {selections.hotel.airportPickup && <p className="text-[8px] text-emerald-600 mt-0.5 font-bold">+ Airport Pickup</p>}
                        </div>
                        <span className="font-black text-blue-600">+₹{hotelCost.toLocaleString('en-IN')}</span>
                    </div>
                )}

                {/* Dining */}
                {selections.food.length > 0 && (
                    <div className="flex justify-between items-start text-xs font-bold text-gray-700">
                        <div>
                            <p className="text-orange-500">Dining Selections</p>
                            <p className="text-[9px] text-gray-400 mt-0.5">{selections.food.length} Packages Booked</p>
                        </div>
                        <span className="font-black text-orange-500">+₹{diningCost.toLocaleString('en-IN')}</span>
                    </div>
                )}

                {/* Transport */}
                {selections.transport && (
                    <div className="flex justify-between items-start text-xs font-bold text-gray-700">
                        <div>
                            <p className="text-emerald-600">Transport & Transit</p>
                            <p className="text-[9px] text-gray-400 mt-0.5">{selections.transport.providerName} ({selections.transport.transportMode})</p>
                        </div>
                        <span className="font-black text-emerald-600">+₹{transportCost.toLocaleString('en-IN')}</span>
                    </div>
                )}

                {/* Activities */}
                {selections.activities.length > 0 && (
                    <div className="flex justify-between items-start text-xs font-bold text-gray-700">
                        <div>
                            <p className="text-indigo-500">Curated Activities</p>
                            <p className="text-[9px] text-gray-400 mt-0.5">{selections.activities.length} Events Booked</p>
                        </div>
                        <span className="font-black text-indigo-500">+₹{activitiesCost.toLocaleString('en-IN')}</span>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center pt-2">
                <div>
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Est. Grand Total</span>
                    <h4 className="text-2xl font-black text-[#0A66C2] flex items-center mt-1">
                        <IndianRupee className="w-5 h-5 mr-0.5 animate-pulse" /> {grandTotal.toLocaleString('en-IN')}
                    </h4>
                </div>
            </div>
        </div>
    );

    return (
        <PlannerLayout currentStep={activeTab} onStepClick={(step) => setActiveTab(step)}>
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

            {/* Grid Container */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                
                {/* Form & Selection Content Area */}
                <div className="lg:col-span-2 min-h-[500px]">
                    {activeTab === 'destination' && renderDestinationForm()}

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
                                    configPanel={hotelConfig(hotel.hotelId)}
                                    details={[
                                        { icon: <Star className="w-3 h-3 text-amber-400 fill-amber-400" />, text: `${hotel.starRating ?? 'N/A'} Stars` },
                                        { icon: <MapPin className="w-3 h-3 text-gray-400" />, text: hotel.address ?? 'N/A' }
                                    ]}
                                />
                            )) : <EmptyState type="Hotels" />}
                            <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                                <button 
                                    onClick={() => setActiveTab('destination')}
                                    className="text-gray-400 hover:text-gray-900 font-black text-[10px] uppercase tracking-widest"
                                >
                                    Back to Destination
                                </button>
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
                                    configPanel={foodConfig(food.foodId)}
                                    details={[
                                        { icon: <Clock className="w-3 h-3 text-gray-400" />, text: food.foodType ?? 'N/A' },
                                        { icon: <Calendar className="w-3 h-3 text-gray-400" />, text: food.mealDate ?? 'N/A' }
                                    ]}
                                />
                            )) : <EmptyState type="Dining Options" />}
                            <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                                <button 
                                    onClick={() => setActiveTab('hotels')}
                                    className="text-gray-400 hover:text-gray-900 font-black text-[10px] uppercase tracking-widest"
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
                                    configPanel={transportConfig(t.transportId)}
                                    details={[
                                        { icon: <Clock className="w-3 h-3 text-gray-400" />, text: 'Scheduled' }
                                    ]}
                                />
                            )) : <EmptyState type="Transport" />}
                            <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                                <button 
                                    onClick={() => setActiveTab('food')}
                                    className="text-gray-400 hover:text-gray-900 font-black text-[10px] uppercase tracking-widest"
                                >
                                    Back to Dining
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
                                    configPanel={activityConfig(act.activityId)}
                                    details={[
                                        { icon: <Clock className="w-3 h-3 text-gray-400" />, text: `${act.durationHours ?? 'N/A'} Hours` },
                                        { icon: <Calendar className="w-3 h-3 text-gray-400" />, text: act.activityDate ?? 'N/A' }
                                    ]}
                                />
                            )) : <EmptyState type="Activities" />}
                            <div className="col-span-full flex justify-between mt-12 border-t border-gray-100 pt-8">
                                <button 
                                    onClick={() => setActiveTab('transport')}
                                    className="text-gray-400 hover:text-gray-900 font-black text-[10px] uppercase tracking-widest"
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

                    {activeTab === 'review' && (
                        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm">
                                <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-3">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" /> Final Plan & Cost Review
                                </h2>
                                
                                <div className="space-y-4">
                                    {/* Base Trip */}
                                    <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                        <span className="flex items-center"><Flag className="w-4 h-4 mr-3 text-gray-400" /> Base Trip Package ({travelerCount} Travelers)</span>
                                        <span>₹{basePrice.toLocaleString('en-IN')}</span>
                                    </div>

                                    {/* Hotel */}
                                    {selections.hotel && (
                                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><BedDouble className="w-4 h-4 mr-3 text-blue-500" /> Hotel: {selections.hotel.hotelName} ({selections.hotel.roomClass?.toUpperCase()})</span>
                                            <span className="text-blue-600">+₹{hotelCost.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}

                                    {/* Food */}
                                    {selections.food.map(f => (
                                        <div key={f.foodId} className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><UtensilsCrossed className="w-4 h-4 mr-3 text-orange-500" /> Dining: {f.restaurantName} ({f.mealPlan?.toUpperCase()})</span>
                                            <span className="text-orange-600">+₹{(parseFloat(f.cost || 0) * travelerCount * stayNights).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}

                                    {/* Transport */}
                                    {selections.transport && (
                                        <div className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><Car className="w-4 h-4 mr-3 text-emerald-500" /> Transport: {selections.transport.providerName}</span>
                                            <span className="text-emerald-600">+₹{transportCost.toLocaleString('en-IN')}</span>
                                        </div>
                                    )}

                                    {/* Activities */}
                                    {selections.activities.map(a => (
                                        <div key={a.activityId} className="flex justify-between items-center text-sm font-bold text-gray-800 pb-4 border-b border-gray-100 border-dashed">
                                            <span className="flex items-center"><Star className="w-4 h-4 mr-3 text-indigo-500" /> Activity: {a.activityName} ({a.slot?.toUpperCase()} - {a.participantCount} pax)</span>
                                            <span className="text-indigo-600">+₹{(parseFloat(a.costs || 0) * (a.participantCount || 1)).toLocaleString('en-IN')}</span>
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
                    )}

                    {activeTab === 'payment' && (
                        <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-white p-8 rounded-[2rem] border-2 border-gray-100 shadow-sm">
                                <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                    <CreditCard className="w-6 h-6 text-blue-500" /> Secure Payment
                                </h2>

                                <div className="space-y-8">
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
                                                        ? 'border-[#0A66C2] bg-white text-[#0A66C2] shadow-lg shadow-blue-55'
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
                                    className="bg-[#0A66C2] hover:bg-[#004182] text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 disabled:opacity-60 shadow-xl shadow-blue-100 w-full sm:w-auto active:scale-95 font-bold"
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

                {/* Sticky Price Sidebar (Desktop only) */}
                <div className="hidden lg:block lg:col-span-1">
                    {renderLivePricingSidebar()}
                </div>
            </div>

            {/* Floating Mobile Drawer (Mobile only) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-100 px-6 py-4 shadow-2xl z-50 flex items-center justify-between">
                <div>
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Est. Grand Total</p>
                    <p className="text-xl font-black text-[#0A66C2] flex items-center">
                        <IndianRupee className="w-4 h-4 mr-0.5" />{grandTotal.toLocaleString('en-IN')}
                    </p>
                </div>
                <button 
                    onClick={() => {
                        if (activeTab === 'destination') setActiveTab('hotels');
                        else if (activeTab === 'hotels') setActiveTab('food');
                        else if (activeTab === 'food') setActiveTab('transport');
                        else if (activeTab === 'transport') setActiveTab('activities');
                        else if (activeTab === 'activities') setActiveTab('review');
                        else if (activeTab === 'review') setActiveTab('payment');
                    }}
                    className="bg-[#0A66C2] text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 shadow-lg shadow-blue-100"
                >
                    Continue
                </button>
            </div>
        </PlannerLayout>
    );
};

const SelectionCard = ({ title, subtitle, price, unit, icon, onSelect, isSelected, isSaving, details, image, configPanel }) => (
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
        
        <div className="space-y-2 mb-6">
            {details.map((detail, i) => (
                <div key={i} className="flex items-center gap-2 text-[10px] font-bold text-gray-500 font-inter">
                    {detail.icon} <span>{detail.text}</span>
                </div>
            ))}
        </div>

        {/* Configuration Panel for upgrades */}
        {configPanel && (
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6">
                {configPanel}
            </div>
        )}

        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
            <div>
                <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Investment</p>
                <div className="flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900 flex items-center"><IndianRupee className="w-3 h-3" />{(parseFloat(price ?? 0)).toLocaleString('en-IN')}</span>
                    <span className="text-[9px] font-bold text-gray-400">/{unit}</span>
                </div>
            </div>
            <button 
                onClick={onSelect}
                disabled={isSelected || isSaving}
                className={`px-5 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-widest transition-all ${
                    isSelected 
                    ? 'bg-emerald-50 text-emerald-600 cursor-default font-black' 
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
        <Loader2 className="w-8 h-8 text-gray-200 mb-4 animate-spin-slow" />
        <h3 className="text-lg font-bold text-gray-700">No {type} Available</h3>
        <p className="text-gray-400 text-sm">No specific {type.toLowerCase()} found for this trip.</p>
    </div>
);

export default CustomizeTrip;
