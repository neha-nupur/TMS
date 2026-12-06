import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MapPin, Calendar, Building2, Utensils, Sparkles, Car, ClipboardCheck,
  CreditCard, ChevronRight, ChevronLeft, Check, Trash2, AlertCircle,
  Loader2, ShieldCheck, Search, Star, Clock, Users, Save, Plus
} from 'lucide-react';
import { catalogueApi, tripPlanApi, bookingApi, paymentApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, computeNights, getDestinationImage, handleImgError, TRIP_CATEGORIES } from '../../utils/formatters';
import { getAssetImage, getFoodImage } from '../../services/assetHydration';
import { Button, Badge } from '../../components/common/UI';

const STEPS = [
  { id: 1, key: 'destination', label: 'Destination', icon: MapPin },
  { id: 2, key: 'details', label: 'Trip Details', icon: Calendar },
  { id: 3, key: 'hotels', label: 'Stay', icon: Building2 },
  { id: 4, key: 'dining', label: 'Dining', icon: Utensils },
  { id: 5, key: 'activities', label: 'Activities', icon: Sparkles },
  { id: 6, key: 'transport', label: 'Transport', icon: Car },
  { id: 7, key: 'review', label: 'Review', icon: ClipboardCheck },
  { id: 8, key: 'payment', label: 'Book & Pay', icon: CreditCard },
];

const TripBuilder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [loadingInit, setLoadingInit] = useState(true);
  const [saving, setSaving] = useState(false);

  // Catalogue states
  const [destinations, setDestinations] = useState([]);
  const [destQuery, setDestQuery] = useState('');
  const [hotels, setHotels] = useState([]);
  const [foods, setFoods] = useState([]);
  const [activities, setActivities] = useState([]);
  const [transports, setTransports] = useState([]);

  // Filters
  const [hotelStar, setHotelStar] = useState('ALL');
  const [hotelMaxPrice, setHotelMaxPrice] = useState(50000);
  const [transportModeFilter, setTransportModeFilter] = useState('ALL');

  // Plan state (persisted in backend once created)
  const [planId, setPlanId] = useState(searchParams.get('planId') ? parseInt(searchParams.get('planId'), 10) : null);
  const [planDetail, setPlanDetail] = useState(null);

  const [details, setDetails] = useState({
    destinationId: searchParams.get('destinationId') ? parseInt(searchParams.get('destinationId'), 10) : null,
    tripCategory: searchParams.get('category') || 'FAMILY',
    departureCity: searchParams.get('departureCity') || '',
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    adults: parseInt(searchParams.get('adults') || '2', 10),
    children: 0,
    infants: 0,
    budgetRange: 'MODERATE',
    planTitle: '',
    categoryMeta: {
      institutionName: '',
      coordinatorName: '',
      coordinatorPhone: '',
      studentOrEmployeeCount: '',
      facultyOrTeamCount: '',
      specialNotes: '',
    },
  });

  // Step 3-6 local option controls
  const [hotelOpts, setHotelOpts] = useState({ roomType: 'STANDARD', rooms: 1, airportPickup: false });
  const [diningOpts, setDiningOpts] = useState({ mealPlan: 'STANDARD', mealCount: 1, dietaryPreference: 'Veg' });
  const [activityOpts, setActivityOpts] = useState({ timeSlot: 'MORNING' });
  const [transportOpts, setTransportOpts] = useState({ direction: 'OUTBOUND', pickupLocation: '', luggageAddon: false });

  // Step 8 Booking & Payment state
  const [contact, setContact] = useState({
    contactName: user?.fullName || '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    emergencyContact: '',
    specialRequests: '',
  });
  const [travelers, setTravelers] = useState([{ fullName: user?.fullName || '', age: user?.age || 25, gender: user?.gender || 'Male', travelerType: 'ADULT' }]);
  const [bookingDetail, setBookingDetail] = useState(null);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    if (user) {
      setContact((c) => ({
        ...c,
        contactName: c.contactName || user.fullName || '',
        contactEmail: c.contactEmail || user.email || '',
        contactPhone: c.contactPhone || user.phone || '',
      }));
    }
  }, [user]);

  const loadDestinationCatalogue = useCallback(async (destId) => {
    if (!destId) return;
    try {
      const [h, f, a, t] = await Promise.all([
        catalogueApi.getHotelsByDestination(destId),
        catalogueApi.getFoodByDestination(destId),
        catalogueApi.getActivitiesByDestination(destId),
        catalogueApi.searchTransports({ destinationId: destId }),
      ]);
      setHotels(Array.isArray(h) ? h : []);
      setFoods(Array.isArray(f) ? f : []);
      setActivities(Array.isArray(a) ? a : []);
      setTransports(Array.isArray(t) ? t : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load destination options.'), 'error');
    }
  }, [showToast]);

  useEffect(() => {
    const init = async () => {
      setLoadingInit(true);
      try {
        const dests = await catalogueApi.getDestinations();
        setDestinations(Array.isArray(dests) ? dests : []);

        const existingPlanId = searchParams.get('planId');
        if (existingPlanId && isAuthenticated) {
          const pd = await tripPlanApi.getPlan(existingPlanId);
          setPlanDetail(pd);
          setPlanId(pd.plan.tripPlanId);
          let meta = {};
          try { meta = pd.plan.categoryDetails ? JSON.parse(pd.plan.categoryDetails) : {}; } catch { meta = {}; }
          setDetails({
            destinationId: pd.plan.destination?.destinationId || null,
            tripCategory: pd.plan.tripCategory || 'FAMILY',
            departureCity: pd.plan.departureCity || '',
            startDate: pd.plan.startDate || '',
            endDate: pd.plan.endDate || '',
            adults: pd.plan.adults || 2,
            children: pd.plan.children || 0,
            infants: pd.plan.infants || 0,
            budgetRange: pd.plan.budgetRange || 'MODERATE',
            planTitle: pd.plan.planTitle || '',
            categoryMeta: {
              institutionName: meta.institutionName || '',
              coordinatorName: meta.coordinatorName || '',
              coordinatorPhone: meta.coordinatorPhone || '',
              studentOrEmployeeCount: meta.studentOrEmployeeCount || '',
              facultyOrTeamCount: meta.facultyOrTeamCount || '',
              specialNotes: meta.specialNotes || '',
            },
          });
          if (pd.plan.destination?.destinationId) {
            await loadDestinationCatalogue(pd.plan.destination.destinationId);
            setStep(7);
          }
        } else if (searchParams.get('destinationId')) {
          const dId = parseInt(searchParams.get('destinationId'), 10);
          await loadDestinationCatalogue(dId);
          setStep(2);
        }
      } catch (err) {
        showToast(extractErrorMessage(err, 'Failed to initialize trip builder.'), 'error');
      } finally {
        setLoadingInit(false);
      }
    };
    init();
  }, [searchParams, isAuthenticated, loadDestinationCatalogue, showToast]);

  const selectedDestination = destinations.find((d) => d.destinationId === details.destinationId) || planDetail?.plan?.destination;
  const nights = computeNights(details.startDate, details.endDate);
  const totalTravelers = (details.adults || 0) + (details.children || 0);

  const ensurePlanSaved = async (statusOverride) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save your trip plan and customize services.', 'info');
      navigate('/login', { state: { from: `/plan-trip?destinationId=${details.destinationId || ''}&category=${details.tripCategory}` } });
      return null;
    }
    if (!details.destinationId) {
      showToast('Please select a destination first.', 'error');
      setStep(1);
      return null;
    }
    if (details.startDate && details.endDate && details.endDate < details.startDate) {
      showToast('Return date cannot be before departure date.', 'error');
      return null;
    }

    setSaving(true);
    try {
      const payload = {
        destinationId: details.destinationId,
        planTitle: details.planTitle || `${selectedDestination?.destinationName || 'Custom'} ${details.tripCategory} Trip`,
        tripCategory: details.tripCategory,
        departureCity: details.departureCity,
        startDate: details.startDate || null,
        endDate: details.endDate || null,
        adults: details.adults,
        children: details.children,
        infants: details.infants,
        budgetRange: details.budgetRange,
        categoryDetails: JSON.stringify(details.categoryMeta),
        status: statusOverride || undefined,
      };
      const res = planId
        ? await tripPlanApi.updatePlan(planId, payload)
        : await tripPlanApi.createPlan(payload);
      setPlanId(res.plan.tripPlanId);
      setPlanDetail(res);
      return res;
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save trip plan.'), 'error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSelectDestination = async (dest) => {
    setDetails((prev) => ({ ...prev, destinationId: dest.destinationId }));
    await loadDestinationCatalogue(dest.destinationId);
    setStep(2);
  };

  const handleContinueFromDetails = async () => {
    const saved = await ensurePlanSaved('DRAFT');
    if (saved) setStep(3);
  };

  const handleSelectHotel = async (hotel) => {
    const active = await ensurePlanSaved();
    if (!active) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.selectHotel(active.plan.tripPlanId, {
        hotelId: hotel.hotelId,
        roomType: hotelOpts.roomType,
        rooms: hotelOpts.rooms,
        nights,
        airportPickup: hotelOpts.airportPickup,
      });
      setPlanDetail(updated);
      showToast(`Selected ${hotel.hotelName}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipOrRemoveHotel = async (advance = false) => {
    if (!planId) { if (advance) setStep(4); return; }
    setSaving(true);
    try {
      const updated = await tripPlanApi.removeHotel(planId);
      setPlanDetail(updated);
      if (advance) setStep(4);
      else showToast('Hotel selection removed.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectDining = async (food) => {
    const active = await ensurePlanSaved();
    if (!active) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.selectDining(active.plan.tripPlanId, {
        foodId: food.foodId,
        mealPlan: diningOpts.mealPlan,
        mealCount: diningOpts.mealCount,
        peopleCount: Math.max(1, totalTravelers),
        dietaryPreference: diningOpts.dietaryPreference,
      });
      setPlanDetail(updated);
      showToast(`Added ${food.restaurantName}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveDining = async (foodId) => {
    if (!planId) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.removeDining(planId, foodId);
      setPlanDetail(updated);
      showToast('Dining option removed.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipDining = async () => {
    if (planId) {
      const updated = await tripPlanApi.updatePlan(planId, { skipDining: true });
      setPlanDetail(updated);
    }
    setStep(5);
  };

  const handleSelectActivity = async (act) => {
    const active = await ensurePlanSaved();
    if (!active) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.selectActivity(active.plan.tripPlanId, {
        activityId: act.activityId,
        activityDate: details.startDate || null,
        timeSlot: activityOpts.timeSlot,
        participants: Math.max(1, totalTravelers),
      });
      setPlanDetail(updated);
      showToast(`Added activity: ${act.activityName}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveActivity = async (activityId) => {
    if (!planId) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.removeActivity(planId, activityId);
      setPlanDetail(updated);
      showToast('Activity removed.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipActivities = async () => {
    if (planId) {
      const updated = await tripPlanApi.updatePlan(planId, { skipActivities: true });
      setPlanDetail(updated);
    }
    setStep(6);
  };

  const handleSelectTransport = async (tr) => {
    const active = await ensurePlanSaved();
    if (!active) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.selectTransport(active.plan.tripPlanId, {
        transportId: tr.transportId,
        direction: transportOpts.direction,
        passengers: Math.max(1, totalTravelers),
        pickupLocation: transportOpts.pickupLocation || details.departureCity || 'Main Terminal',
        luggageAddon: transportOpts.luggageAddon,
      });
      setPlanDetail(updated);
      showToast(`${transportOpts.direction} transport selected`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveTransport = async (direction) => {
    if (!planId) return;
    setSaving(true);
    try {
      const updated = await tripPlanApi.removeTransport(planId, direction);
      setPlanDetail(updated);
      showToast(`${direction} transport removed.`, 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSkipTransport = async () => {
    if (planId) {
      const updated = await tripPlanApi.updatePlan(planId, { skipTransport: true });
      setPlanDetail(updated);
    }
    setStep(7);
  };

  const handleCreateBookingAndOrder = async (e) => {
    e.preventDefault();
    if (!planId) return;
    setSaving(true);
    setPaymentError('');
    try {
      const bDetail = await bookingApi.createFromPlan({
        tripPlanId: planId,
        ...contact,
        travelers,
      });
      setBookingDetail(bDetail);

      const order = await paymentApi.createOrder({
        bookingId: bDetail.booking.bookingId,
        paymentMethod,
      });
      setPaymentOrder(order);
      showToast('Booking created (PENDING). Complete payment verification below.', 'info');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not initialize booking order.');
      setPaymentError(msg);
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyPayment = async (outcome) => {
    if (!paymentOrder) return;
    setSaving(true);
    setPaymentError('');
    try {
      const verified = await paymentApi.verify({
        orderId: paymentOrder.orderId,
        outcome,
        failureReason: outcome === 'FAILED' ? 'Simulated card/UPI decline' : outcome === 'CANCELLED' ? 'Cancelled by user' : undefined,
      });

      if (verified.paymentStatus === 'SUCCESS') {
        showToast('Payment verified & booking confirmed!', 'success');
        navigate(`/booking/success/${bookingDetail.booking.bookingId}`);
      } else {
        setPaymentError(`Payment ${verified.paymentStatus}: ${verified.failureReason || 'Booking remains PENDING.'}`);
        setPaymentOrder(null);
        showToast(`Payment ${verified.paymentStatus}. Booking is NOT confirmed.`, 'error');
      }
    } catch (err) {
      setPaymentError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center bg-slate-50">
        <Loader2 className="w-9 h-9 text-teal-600 animate-spin" />
      </div>
    );
  }

  const summary = planDetail?.priceSummary;
  const selectedHotels = planDetail?.hotels || [];
  const selectedDining = planDetail?.dining || [];
  const selectedActivities = planDetail?.activities || [];
  const selectedTransports = planDetail?.transports || [];

  const filteredDestinations = destinations.filter((d) =>
    !destQuery.trim() ||
    d.destinationName?.toLowerCase().includes(destQuery.toLowerCase()) ||
    d.state?.toLowerCase().includes(destQuery.toLowerCase())
  );

  const filteredHotels = hotels.filter((h) => {
    const pOk = Number(h.costPerNight || 0) <= hotelMaxPrice;
    const sOk = hotelStar === 'ALL' || String(h.starRating) === hotelStar;
    return pOk && sOk;
  });

  const filteredTransports = transports.filter((t) =>
    transportModeFilter === 'ALL' || (t.transportMode || '').toLowerCase().includes(transportModeFilter.toLowerCase())
  );

  const isGroupCategory = ['SCHOOL', 'COLLEGE', 'UNIVERSITY', 'CORPORATE', 'PARENT'].includes(details.tripCategory);

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-16">
      {/* Persistent Progress Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[680px] gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              const done = step > s.id;
              const canJump = s.id === 1 || Boolean(details.destinationId);
              return (
                <button
                  key={s.id}
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : done
                      ? 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                      : 'text-slate-400 hover:text-slate-700 disabled:opacity-40'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                    active ? 'bg-teal-500 text-white' : done ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  </span>
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* MAIN STEP CONTENT */}
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 1: DESTINATION */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 1 of 8</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Where Would You Like to Go?</h1>
                <p className="text-sm text-slate-500 mt-1">Select a destination to load verified hotels, dining, activities, and transport.</p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={destQuery}
                  onChange={(e) => setDestQuery(e.target.value)}
                  placeholder="Search destinations by name or state..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredDestinations.map((d, idx) => {
                  const selected = details.destinationId === d.destinationId;
                  return (
                    <button
                      key={d.destinationId}
                      onClick={() => handleSelectDestination(d)}
                      className={`text-left rounded-2xl border overflow-hidden transition-all flex flex-col ${
                        selected ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-md' : 'border-slate-200 hover:border-teal-300'
                      }`}
                    >
                      <img src={getDestinationImage(d.destinationName, d.imageUrl, idx)} alt={d.destinationName} onError={handleImgError} className="h-36 w-full object-cover" />
                      <div className="p-4">
                        <p className="text-xs font-semibold text-teal-600">{[d.state, d.country].filter(Boolean).join(', ')}</p>
                        <h3 className="text-lg font-bold text-slate-900">{d.destinationName}</h3>
                        <p className="text-xs text-slate-500 mt-1">Best season: {d.bestSeason || 'All year'}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: TRIP DETAILS */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 2 of 8</p>
                  <h1 className="text-2xl font-extrabold text-slate-900">Trip Details &amp; Category</h1>
                  <p className="text-sm text-slate-500">Destination: <span className="font-bold text-slate-800">{selectedDestination?.destinationName}</span></p>
                </div>
                {isAuthenticated && (
                  <Button variant="outline" size="sm" onClick={() => ensurePlanSaved('SAVED')} disabled={saving}>
                    <Save className="w-4 h-4" /> Save Draft
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Trip Category</label>
                  <select
                    value={details.tripCategory}
                    onChange={(e) => setDetails((p) => ({ ...p, tripCategory: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
                  >
                    {TRIP_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label} ({c.group})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Departure City</label>
                  <input
                    type="text"
                    value={details.departureCity}
                    onChange={(e) => setDetails((p) => ({ ...p, departureCity: e.target.value }))}
                    placeholder="e.g. Mumbai, Delhi, Bangalore"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Departure Date</label>
                  <input
                    type="date"
                    value={details.startDate}
                    onChange={(e) => setDetails((p) => ({ ...p, startDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Return Date</label>
                  <input
                    type="date"
                    value={details.endDate}
                    onChange={(e) => setDetails((p) => ({ ...p, endDate: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Adults</label>
                  <input type="number" min={1} value={details.adults} onChange={(e) => setDetails((p) => ({ ...p, adults: Math.max(1, parseInt(e.target.value || '1', 10)) }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Children</label>
                  <input type="number" min={0} value={details.children} onChange={(e) => setDetails((p) => ({ ...p, children: Math.max(0, parseInt(e.target.value || '0', 10)) }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Infants</label>
                  <input type="number" min={0} value={details.infants} onChange={(e) => setDetails((p) => ({ ...p, infants: Math.max(0, parseInt(e.target.value || '0', 10)) }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold" />
                </div>
              </div>

              {/* Dynamic Category-Specific Fields */}
              {isGroupCategory && (
                <div className="bg-teal-50/60 border border-teal-200 rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-bold text-teal-900">
                    {details.tripCategory} Specific Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder={details.tripCategory === 'CORPORATE' ? 'Company Name' : details.tripCategory === 'PARENT' ? 'Primary Family Contact' : 'School / College Name'}
                      value={details.categoryMeta.institutionName}
                      onChange={(e) => setDetails((p) => ({ ...p, categoryMeta: { ...p.categoryMeta, institutionName: e.target.value } }))}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-teal-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={details.tripCategory === 'CORPORATE' ? 'Team / HR Coordinator' : 'Faculty / Trip Coordinator Name'}
                      value={details.categoryMeta.coordinatorName}
                      onChange={(e) => setDetails((p) => ({ ...p, categoryMeta: { ...p.categoryMeta, coordinatorName: e.target.value } }))}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-teal-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Coordinator Phone / Emergency Contact"
                      value={details.categoryMeta.coordinatorPhone}
                      onChange={(e) => setDetails((p) => ({ ...p, categoryMeta: { ...p.categoryMeta, coordinatorPhone: e.target.value } }))}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-teal-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder={details.tripCategory === 'PARENT' ? 'Accessibility / Medical Requirements' : 'Faculty / Accompanying Count or Notes'}
                      value={details.categoryMeta.specialNotes}
                      onChange={(e) => setDetails((p) => ({ ...p, categoryMeta: { ...p.categoryMeta, specialNotes: e.target.value } }))}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-teal-200 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(1)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <Button onClick={handleContinueFromDetails} disabled={saving}>
                  {saving ? 'Saving...' : <>Continue to Stay <ChevronRight className="w-4 h-4" /></>}
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: ACCOMMODATION */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 3 of 8 · Optional</p>
                  <h1 className="text-2xl font-extrabold text-slate-900">Find Your Perfect Stay</h1>
                  <p className="text-xs text-slate-500">No hotel is selected automatically. Choose one or arrange your own stay.</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleSkipOrRemoveHotel(true)}>
                  I&apos;ll arrange my own accommodation (Skip)
                </Button>
              </div>

              {/* Room & Filter Controls */}
              <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Room Type</label>
                  <select value={hotelOpts.roomType} onChange={(e) => setHotelOpts((p) => ({ ...p, roomType: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="STANDARD">Standard (Base)</option>
                    <option value="DELUXE">Deluxe (+₹2,500/night)</option>
                    <option value="SUITE">Suite (+₹5,000/night)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Rooms</label>
                  <input type="number" min={1} max={20} value={hotelOpts.rooms}
                    onChange={(e) => setHotelOpts((p) => ({ ...p, rooms: Math.max(1, parseInt(e.target.value || '1', 10)) }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold" />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Star Filter</label>
                  <select value={hotelStar} onChange={(e) => setHotelStar(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="ALL">All Stars</option>
                    <option value="5">5 Star</option>
                    <option value="4">4 Star</option>
                    <option value="3">3 Star</option>
                  </select>
                </div>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="font-bold text-slate-600 block mb-1">Max ₹/night</label>
                    <input type="number" min={1000} step={500} value={hotelMaxPrice}
                      onChange={(e) => setHotelMaxPrice(Number(e.target.value || 50000))}
                      className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold" />
                  </div>
                  <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer pb-2 whitespace-nowrap">
                    <input type="checkbox" checked={hotelOpts.airportPickup} onChange={(e) => setHotelOpts((p) => ({ ...p, airportPickup: e.target.checked }))} />
                    Pickup (+₹1.2k)
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredHotels.map((h) => {
                  const isSel = selectedHotels.some((sh) => sh.hotel?.hotelId === h.hotelId);
                  return (
                    <div key={h.hotelId} className={`rounded-2xl border overflow-hidden flex flex-col ${isSel ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200'}`}>
                      <img src={h.imageUrl || getAssetImage('hotels', h.hotelId)} alt={h.hotelName} onError={handleImgError} className="h-40 w-full object-cover" />
                      <div className="p-4 flex-1 flex flex-col">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-semibold text-teal-600">{h.city}</span>
                          {h.starRating && <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-500" /> {h.starRating}</span>}
                        </div>
                        <h3 className="font-bold text-slate-900">{h.hotelName}</h3>
                        <p className="text-xs text-slate-500 mb-3">{h.address}</p>
                        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="font-extrabold text-slate-900">{formatCurrency(h.costPerNight)}</span>
                            <span className="text-xs text-slate-500">/night</span>
                          </div>
                          {isSel ? (
                            <Button size="sm" variant="danger" onClick={() => handleSkipOrRemoveHotel(false)}>
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </Button>
                          ) : (
                            <Button size="sm" onClick={() => handleSelectHotel(h)} disabled={saving}>Select</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(2)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <Button onClick={() => setStep(4)}>Continue to Dining <ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          )}

          {/* STEP 4: DINING */}
          {step === 4 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 4 of 8 · Optional</p>
                  <h1 className="text-2xl font-extrabold text-slate-900">Choose Your Dining Experience</h1>
                  <p className="text-xs text-slate-500">Select restaurants and meal plans explicitly, or skip dining.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleSkipDining}>Skip Dining</Button>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Meal Plan</label>
                  <select value={diningOpts.mealPlan} onChange={(e) => setDiningOpts((p) => ({ ...p, mealPlan: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="STANDARD">Standard (Base)</option>
                    <option value="HALF_BOARD">Half Board (+₹1,200/person)</option>
                    <option value="FULL_BOARD">Full Board (+₹2,500/person)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Number of Meals</label>
                  <input type="number" min={1} max={30} value={diningOpts.mealCount}
                    onChange={(e) => setDiningOpts((p) => ({ ...p, mealCount: Math.max(1, parseInt(e.target.value || '1', 10)) }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold" />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Dietary Preference</label>
                  <select value={diningOpts.dietaryPreference} onChange={(e) => setDiningOpts((p) => ({ ...p, dietaryPreference: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="Veg">Vegetarian</option>
                    <option value="Non-Veg">Non-Vegetarian</option>
                    <option value="Jain">Jain</option>
                    <option value="Vegan">Vegan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {foods.map((f) => {
                  const isSel = selectedDining.some((sd) => sd.food?.foodId === f.foodId);
                  return (
                    <div key={f.foodId} className={`rounded-2xl border overflow-hidden flex flex-col ${isSel ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200'}`}>
                      <img src={f.imageUrl || getFoodImage(f.cuisineType, f.foodType, f.foodId)} alt={f.restaurantName} onError={handleImgError} className="h-36 w-full object-cover" />
                      <div className="p-4 flex-1 flex flex-col">
                        <Badge tone="coral" className="w-fit mb-1">{f.cuisineType || f.foodType}</Badge>
                        <h3 className="font-bold text-slate-900">{f.restaurantName}</h3>
                        <p className="text-xs text-slate-500 mb-3">{f.foodType}</p>
                        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">{formatCurrency(f.cost)}<span className="text-xs font-normal text-slate-500">/meal</span></span>
                          {isSel ? (
                            <Button size="sm" variant="danger" onClick={() => handleRemoveDining(f.foodId)}>
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </Button>
                          ) : (
                            <Button size="sm" onClick={() => handleSelectDining(f)} disabled={saving}>Add</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(3)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <Button onClick={() => setStep(5)}>Continue to Activities <ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          )}

          {/* STEP 5: ACTIVITIES */}
          {step === 5 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 5 of 8 · Optional</p>
                  <h1 className="text-2xl font-extrabold text-slate-900">Make Your Trip Unforgettable</h1>
                  <p className="text-xs text-slate-500">Pick one or more experiences, or skip this step.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleSkipActivities}>Skip Activities</Button>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4 text-xs">
                <label className="font-bold text-slate-600">Preferred Time Slot:</label>
                <select value={activityOpts.timeSlot} onChange={(e) => setActivityOpts({ timeSlot: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                  <option value="MORNING">Morning</option>
                  <option value="AFTERNOON">Afternoon</option>
                  <option value="EVENING">Evening</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activities.map((a) => {
                  const isSel = selectedActivities.some((sa) => sa.activity?.activityId === a.activityId);
                  return (
                    <div key={a.activityId} className={`rounded-2xl border overflow-hidden flex flex-col ${isSel ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200'}`}>
                      <img src={a.imageUrl || getAssetImage('activities', a.activityId)} alt={a.activityName} onError={handleImgError} className="h-36 w-full object-cover" />
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-slate-900">{a.activityName}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-2 mt-1 mb-3">
                          <Clock className="w-3.5 h-3.5" /> {a.durationHours || 2} hrs · {a.location}
                        </p>
                        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">{formatCurrency(a.costs)}<span className="text-xs font-normal text-slate-500">/person</span></span>
                          {isSel ? (
                            <Button size="sm" variant="danger" onClick={() => handleRemoveActivity(a.activityId)}>
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </Button>
                          ) : (
                            <Button size="sm" onClick={() => handleSelectActivity(a)} disabled={saving}>Add Activity</Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(4)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <Button onClick={() => setStep(6)}>Continue to Transport <ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          )}

          {/* STEP 6: TRANSPORTATION */}
          {step === 6 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 6 of 8 · Optional</p>
                  <h1 className="text-2xl font-extrabold text-slate-900">Choose How You Want to Travel</h1>
                  <p className="text-xs text-slate-500">Catalogue options (manually managed inventory). You can skip if arranging your own transport.</p>
                </div>
                <Button variant="outline" size="sm" onClick={handleSkipTransport}>I&apos;ll arrange my own transport</Button>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Journey Leg</label>
                  <select value={transportOpts.direction} onChange={(e) => setTransportOpts((p) => ({ ...p, direction: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="OUTBOUND">Outbound</option>
                    <option value="RETURN">Return</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Mode Filter</label>
                  <select value={transportModeFilter} onChange={(e) => setTransportModeFilter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 font-semibold">
                    <option value="ALL">All Modes</option>
                    <option value="Flight">Flight</option>
                    <option value="Train">Train</option>
                    <option value="Bus">Bus</option>
                    <option value="Cab">Cab / Car</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer pb-2">
                    <input type="checkbox" checked={transportOpts.luggageAddon} onChange={(e) => setTransportOpts((p) => ({ ...p, luggageAddon: e.target.checked }))} />
                    Extra Luggage (+₹500)
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                {filteredTransports.map((t) => {
                  const isSel = selectedTransports.some((st) => st.transport?.transportId === t.transportId && st.direction === transportOpts.direction);
                  return (
                    <div key={t.transportId} className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isSel ? 'border-teal-600 bg-teal-50/30' : 'border-slate-200'}`}>
                      <div>
                        <Badge tone="navy" className="mb-1.5">{t.transportMode}</Badge>
                        <h3 className="font-bold text-slate-900">{t.providerName}</h3>
                        <p className="text-xs text-slate-500">Vehicle: {t.vehicleNumber || 'Catalogue Fleet'}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-extrabold text-slate-900">{formatCurrency(t.cost)}</p>
                          <p className="text-[11px] text-slate-400">per passenger</p>
                        </div>
                        {isSel ? (
                          <Button size="sm" variant="danger" onClick={() => handleRemoveTransport(transportOpts.direction)}>
                            Remove
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => handleSelectTransport(t)} disabled={saving}>
                            Select ({transportOpts.direction})
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(5)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <Button onClick={() => setStep(7)}>Review Itinerary <ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
          )}

          {/* STEP 7: REVIEW COMPLETE ITINERARY */}
          {step === 7 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 7 of 8</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Your Trip, Your Way</h1>
                <p className="text-sm text-slate-500">Review every selected service and your backend-verified price breakdown.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 rounded-2xl p-4 text-sm">
                <div><p className="text-xs text-slate-400 font-bold">Destination</p><p className="font-bold text-slate-900">{selectedDestination?.destinationName || '—'}</p></div>
                <div><p className="text-xs text-slate-400 font-bold">Category</p><p className="font-bold text-slate-900">{details.tripCategory}</p></div>
                <div><p className="text-xs text-slate-400 font-bold">Dates</p><p className="font-bold text-slate-900">{details.startDate || 'Flexible'} → {details.endDate || 'Flexible'}</p></div>
                <div><p className="text-xs text-slate-400 font-bold">Travelers</p><p className="font-bold text-slate-900">{details.adults} Ad, {details.children} Ch</p></div>
              </div>

              {/* Selections Summary */}
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">Accommodation</p>
                    {selectedHotels.length > 0 ? selectedHotels.map((sh) => (
                      <p key={sh.id} className="text-sm font-bold text-slate-900">
                        {sh.hotel?.hotelName} · {sh.roomType} ({sh.rooms} room × {sh.nights} nights) — {formatCurrency(sh.totalPriceSnapshot)}
                      </p>
                    )) : <p className="text-sm text-slate-500">Own accommodation (Skipped — ₹0)</p>}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setStep(3)}>Edit</Button>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">Dining</p>
                    {selectedDining.length > 0 ? selectedDining.map((sd) => (
                      <p key={sd.id} className="text-sm font-bold text-slate-900">
                        {sd.food?.restaurantName} ({sd.mealPlan}, {sd.mealCount} meals × {sd.peopleCount} guests) — {formatCurrency(sd.totalPriceSnapshot)}
                      </p>
                    )) : <p className="text-sm text-slate-500">Skipped — ₹0</p>}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setStep(4)}>Edit</Button>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">Activities</p>
                    {selectedActivities.length > 0 ? selectedActivities.map((sa) => (
                      <p key={sa.id} className="text-sm font-bold text-slate-900">
                        {sa.activity?.activityName} ({sa.timeSlot}, {sa.participants} guests) — {formatCurrency(sa.totalPriceSnapshot)}
                      </p>
                    )) : <p className="text-sm text-slate-500">Skipped — ₹0</p>}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setStep(5)}>Edit</Button>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-400">Transportation</p>
                    {selectedTransports.length > 0 ? selectedTransports.map((st) => (
                      <p key={st.id} className="text-sm font-bold text-slate-900">
                        [{st.direction}] {st.transport?.providerName} ({st.transport?.transportMode}) — {formatCurrency(st.totalPriceSnapshot)}
                      </p>
                    )) : <p className="text-sm text-slate-500">Own transport (Skipped — ₹0)</p>}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setStep(6)}>Edit</Button>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-3 pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setStep(6)}><ChevronLeft className="w-4 h-4" /> Back</Button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => ensurePlanSaved('SAVED')} disabled={saving}>
                    <Save className="w-4 h-4" /> Save Trip
                  </Button>
                  <Button variant="coral" size="lg" onClick={() => setStep(8)}>
                    Proceed to Booking <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: TRAVELER DETAILS & SANDBOX PAYMENT */}
          {step === 8 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Step 8 of 8</p>
                <h1 className="text-2xl font-extrabold text-slate-900">Booking Confirmation &amp; Payment</h1>
                <p className="text-sm text-slate-500">All amounts are validated by the backend before creating a payment order.</p>
              </div>

              {!paymentOrder ? (
                <form onSubmit={handleCreateBookingAndOrder} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Contact Name</label>
                      <input type="text" required value={contact.contactName} onChange={(e) => setContact((c) => ({ ...c, contactName: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Contact Email</label>
                      <input type="email" required value={contact.contactEmail} onChange={(e) => setContact((c) => ({ ...c, contactEmail: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number</label>
                      <input type="tel" required value={contact.contactPhone} onChange={(e) => setContact((c) => ({ ...c, contactPhone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Emergency Contact</label>
                      <input type="text" value={contact.emergencyContact} onChange={(e) => setContact((c) => ({ ...c, emergencyContact: e.target.value }))}
                        placeholder="Optional emergency phone"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase text-slate-600">
                        Traveler Roster ({travelers.length})
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setTravelers((prev) => [
                            ...prev,
                            { fullName: '', age: 25, gender: 'Male', travelerType: 'ADULT' },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:text-teal-700 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Traveler
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {travelers.map((trav, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 items-center">
                          <div className="sm:col-span-5">
                            <input
                              type="text"
                              required
                              placeholder={`Traveler ${idx + 1} Full Name`}
                              value={trav.fullName || ''}
                              onChange={(e) =>
                                setTravelers((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, fullName: e.target.value } : item))
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="number"
                              min={1}
                              max={120}
                              required
                              placeholder="Age"
                              value={trav.age ?? 25}
                              onChange={(e) =>
                                setTravelers((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, age: Number(e.target.value || 1) } : item))
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <select
                              value={trav.gender || 'Male'}
                              onChange={(e) =>
                                setTravelers((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, gender: e.target.value } : item))
                                )
                              }
                              className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-sm"
                            >
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <select
                              value={trav.travelerType || 'ADULT'}
                              onChange={(e) =>
                                setTravelers((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, travelerType: e.target.value } : item))
                                )
                              }
                              className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-sm"
                            >
                              <option value="ADULT">Adult</option>
                              <option value="CHILD">Child</option>
                              <option value="INFANT">Infant</option>
                              <option value="STUDENT">Student</option>
                              <option value="FACULTY">Faculty</option>
                            </select>
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            {travelers.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setTravelers((prev) => prev.filter((_, i) => i !== idx))}
                                title="Remove traveler"
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Payment Method (Sandbox Mode)</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['UPI', 'CARD', 'NET_BANKING'].map((m) => (
                        <button type="button" key={m} onClick={() => setPaymentMethod(m)}
                          className={`py-2.5 rounded-xl border text-xs font-bold ${paymentMethod === m ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-slate-200 text-slate-600'}`}>
                          {m.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {paymentError}
                    </div>
                  )}

                  <div className="flex justify-between pt-4 border-t border-slate-100">
                    <Button variant="outline" onClick={() => setStep(7)}><ChevronLeft className="w-4 h-4" /> Back to Review</Button>
                    <Button type="submit" variant="coral" size="lg" disabled={saving || !summary || Number(summary.grandTotal) <= 0}>
                      {saving ? 'Creating Order...' : `Create Booking & Pay ${formatCurrency(summary?.grandTotal || 0)}`}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                    <div>
                      <Badge tone="teal" className="mb-1">SANDBOX PAYMENT GATEWAY</Badge>
                      <h3 className="text-lg font-bold">Order {paymentOrder.orderId}</h3>
                      <p className="text-xs text-slate-400">Booking Ref: {paymentOrder.bookingReference} · Method: {paymentMethod}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Authoritative Total</p>
                      <p className="text-2xl font-extrabold text-teal-400">{formatCurrency(paymentOrder.amount)}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300">
                    Booking is currently <strong>PENDING</strong>. It will only transition to <strong>CONFIRMED</strong> after backend payment verification succeeds.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Button variant="primary" onClick={() => handleVerifyPayment('SUCCESS')} disabled={saving}>
                      <ShieldCheck className="w-4 h-4" /> Simulate Success
                    </Button>
                    <Button variant="danger" onClick={() => handleVerifyPayment('FAILED')} disabled={saving}>
                      Simulate Failure
                    </Button>
                    <Button variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20" onClick={() => handleVerifyPayment('CANCELLED')} disabled={saving}>
                      Cancel Payment
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* LIVE AUTHORITATIVE PRICE SIDEBAR */}
        <aside className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-36 space-y-4 shadow-sm">
            <div className="border-b border-slate-100 pb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-600">Authoritative Ledger</p>
              <h2 className="text-lg font-extrabold text-slate-900">Price Breakdown</h2>
            </div>

            {!summary ? (
              <p className="text-xs text-slate-500">Save Step 2 (Trip Details) to initialize your backend trip plan and live price summary.</p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-slate-600">Base Package</span><span className="font-bold">{formatCurrency(summary.baseAmount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Accommodation</span><span className="font-bold">{formatCurrency(summary.accommodationAmount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Dining</span><span className="font-bold">{formatCurrency(summary.diningAmount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Activities</span><span className="font-bold">{formatCurrency(summary.activityAmount)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Transportation</span><span className="font-bold">{formatCurrency(summary.transportAmount)}</span></div>
                <div className="pt-3 border-t border-slate-100 flex justify-between"><span className="text-slate-600">Subtotal</span><span className="font-bold">{formatCurrency(summary.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-slate-600">Taxes (5% GST)</span><span className="font-bold">{formatCurrency(summary.taxAmount)}</span></div>
                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="font-extrabold text-slate-900">Grand Total</span>
                  <span className="text-2xl font-extrabold text-teal-600">{formatCurrency(summary.grandTotal)}</span>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default TripBuilder;
