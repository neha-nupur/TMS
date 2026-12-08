import React, { useState } from 'react';
import { Car, Calendar, Search, Loader2 } from 'lucide-react';
import { transportV2Api, extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';
import ServiceMaintenance from '../../components/common/ServiceMaintenance';
import LocationAutocomplete from './LocationAutocomplete';

const RIDE_TYPES = [
  { id: 'OUTSTATION_ONE_WAY', label: 'Outstation One-Way' },
  { id: 'OUTSTATION_ROUND_TRIP', label: 'Outstation Round Trip' },
  { id: 'AIRPORT_TRANSFER', label: 'Airport Transfer' },
  { id: 'LOCAL_CITY', label: 'Local City Ride' },
  { id: 'HOURLY_RENTAL', label: 'Hourly Rental' },
];

const VEHICLE_CATS = ['ALL', 'HATCHBACK', 'SEDAN', 'SUV', 'PREMIUM_SUV', 'LUXURY', 'TEMPO_TRAVELLER', 'MINI_BUS'];

const CabSearchView = ({ onSelectForBooking }) => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [form, setForm] = useState({
    rideType: 'OUTSTATION_ONE_WAY',
    pickupLocation: 'AMD',
    dropLocation: 'UDZ',
    pickupDate: tomorrow,
    pickupTime: '09:00',
    returnDate: tomorrow,
    passengers: 2,
    vehicleCategory: 'ALL',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  const runSearch = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await transportV2Api.searchCabs({
        ...form,
        pickupLocation: form.pickupLocation.split(' - ')[0].trim(),
        dropLocation: form.dropLocation.split(' - ')[0].trim(),
        returnDate: form.rideType === 'OUTSTATION_ROUND_TRIP' ? form.returnDate : null,
        vehicleCategory: form.vehicleCategory === 'ALL' ? null : form.vehicleCategory,
      });
      setResponse(data);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const provider = response?.provider;
  const results = response?.results || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2">
          {RIDE_TYPES.map((rt) => (
            <button
              key={rt.id}
              type="button"
              onClick={() => setForm((p) => ({ ...p, rideType: rt.id }))}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                form.rideType === rt.id ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {rt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="CAB"
              label="Pickup Location"
              value={form.pickupLocation}
              onChange={(code) => setForm((p) => ({ ...p, pickupLocation: code }))}
              placeholder="Pickup city or airport"
            />
          </div>
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="CAB"
              label="Drop Location"
              value={form.dropLocation}
              onChange={(code) => setForm((p) => ({ ...p, dropLocation: code }))}
              placeholder="Drop city or address"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Pickup Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.pickupDate}
                onChange={(e) => setForm((p) => ({ ...p, pickupDate: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Category</label>
            <select
              value={form.vehicleCategory}
              onChange={(e) => setForm((p) => ({ ...p, vehicleCategory: e.target.value }))}
              className="w-full px-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
            >
              {VEHICLE_CATS.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Vehicles' : c.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <Button className="w-full py-2.5" onClick={runSearch} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search Cabs
            </Button>
          </div>
        </div>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm">{error}</div>}

      {response && !provider?.configured && (
        <ServiceMaintenance
          icon={Car}
          statusLabel="Coming Soon"
          title="Cab Booking Coming Soon"
          description="We are developing a seamless cab booking experience with live vehicle availability and transparent pricing."
          onBack={() => setResponse(null)}
          backLabel="Modify Search"
        />
      )}

      {response && provider?.configured && results.map((c) => (
        <div key={c.offerId} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-teal-600" />
              <h3 className="font-extrabold text-slate-900">{c.vehicleCategory} · {c.vehicleSample}</h3>
              <Badge tone={c.fareType === 'CONFIRMED_QUOTATION' ? 'teal' : 'amber'}>
                {c.fareType === 'CONFIRMED_QUOTATION' ? 'Confirmed Quote' : 'Estimated Fare'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {c.passengerCapacity} Seats · {c.luggageCapacity} Bags · {c.includedKm} km included · Extra ₹{c.extraKmCharge}/km
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xl font-extrabold text-slate-900">{formatCurrency(c.fare)}</span>
            <Button size="sm" onClick={() => onSelectForBooking({
              mode: 'CAB',
              providerOfferId: c.offerId,
              originCode: form.pickupLocation,
              destinationCode: form.dropLocation,
              journeyDate: form.pickupDate,
              rideType: form.rideType,
              vehicleCategory: c.vehicleCategory,
              fareType: c.fareType,
              baseFare: Number(c.fare || 0),
              taxes: 0,
              convenienceFee: 50,
              providerFee: 0,
              passengersCount: Number(form.passengers || 1),
            })}>Book Cab</Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CabSearchView;
