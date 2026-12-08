import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plane, Train, Bus, Car, ShieldCheck, X, Loader2 } from 'lucide-react';
import { transportV2Api, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';
import TrainSearchView from './TrainSearchView';
import FlightSearchView from './FlightSearchView';
import BusSearchView from './BusSearchView';
import CabSearchView from './CabSearchView';

const MODES = [
  { id: 'trains', label: 'Trains', icon: Train },
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'buses', label: 'Buses', icon: Bus },
  { id: 'cabs', label: 'Cabs', icon: Car },
];

const TransportHub = () => {
  const { mode } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const activeMode = MODES.some((m) => m.id === mode) ? mode : 'trains';
  const [checkoutOffer, setCheckoutOffer] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenCheckout = (offer) => {
    if (!isAuthenticated) {
      showToast('Please sign in to book transport.', 'info');
      navigate('/login');
      return;
    }
    const count = Math.max(1, offer.passengersCount || 1);
    setPassengers(
      Array.from({ length: count }, (_, i) => ({
        fullName: i === 0 ? user?.fullName || '' : '',
        age: i === 0 ? user?.age || 25 : 25,
        gender: i === 0 ? user?.gender || 'Male' : 'Male',
        passengerType: 'ADULT',
        berthPreference: 'NO_PREFERENCE',
      }))
    );
    setCheckoutOffer(offer);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!checkoutOffer) return;
    setSubmitting(true);
    try {
      const created = await transportV2Api.createBooking({
        ...checkoutOffer,
        passengers,
        contactName: user?.fullName,
        contactEmail: user?.email,
        contactPhone: user?.phone || '9999999999',
        idempotencyKey: `VGR-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      const bookingId = created.booking?.id;
      const order = await transportV2Api.createPaymentOrder(bookingId, 'UPI');
      await transportV2Api.verifyPayment(bookingId, { orderId: order.orderId, outcome: 'SUCCESS' });
      showToast('Transport booking submitted! View status in My Dashboard.', 'success');
      setCheckoutOffer(null);
      navigate('/dashboard/my-trips');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-20">
      <section className="bg-slate-900 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-400 mb-1">Book Travel</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold">Multi-Mode Transport Search</h1>
              <p className="text-sm text-slate-300 mt-1">
                Discover trains, flights, buses, and cabs seamlessly inside Voyager.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate(`/transport/${m.id}`)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                    active ? 'bg-teal-600 text-white shadow-lg' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {activeMode === 'trains' && <TrainSearchView onSelectForBooking={handleOpenCheckout} />}
        {activeMode === 'flights' && <FlightSearchView onSelectForBooking={handleOpenCheckout} />}
        {activeMode === 'buses' && <BusSearchView onSelectForBooking={handleOpenCheckout} />}
        {activeMode === 'cabs' && <CabSearchView onSelectForBooking={handleOpenCheckout} />}
      </main>

      {checkoutOffer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <Badge tone="teal">{checkoutOffer.mode}</Badge>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                  {checkoutOffer.originCode} → {checkoutOffer.destinationCode}
                </h2>
              </div>
              <button type="button" onClick={() => setCheckoutOffer(null)} className="p-2 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase text-slate-500">Passenger Details</h3>
                {passengers.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <input
                      type="text"
                      required
                      placeholder={`Passenger ${idx + 1} Full Name`}
                      value={p.fullName}
                      onChange={(e) => setPassengers((prev) => prev.map((it, i) => i === idx ? { ...it, fullName: e.target.value } : it))}
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      max={120}
                      required
                      value={p.age}
                      onChange={(e) => setPassengers((prev) => prev.map((it, i) => i === idx ? { ...it, age: Number(e.target.value) } : it))}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                    <select
                      value={p.gender}
                      onChange={(e) => setPassengers((prev) => prev.map((it, i) => i === idx ? { ...it, gender: e.target.value } : it))}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="bg-slate-50 rounded-xl p-4 space-y-1.5 text-sm">
                <div className="flex justify-between"><span>Base Fare</span><span>{formatCurrency(checkoutOffer.baseFare)}</span></div>
                <div className="flex justify-between"><span>Taxes</span><span>{formatCurrency(checkoutOffer.taxes)}</span></div>
                <div className="flex justify-between"><span>Convenience Fee</span><span>{formatCurrency(checkoutOffer.convenienceFee)}</span></div>
                <div className="flex justify-between font-extrabold text-base pt-2 border-t border-slate-200">
                  <span>Total Payable</span>
                  <span>{formatCurrency(Number(checkoutOffer.baseFare || 0) + Number(checkoutOffer.taxes || 0) + Number(checkoutOffer.convenienceFee || 0))}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-teal-600" /> Verified Server-Side Checkout
                </span>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm & Pay'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default TransportHub;
