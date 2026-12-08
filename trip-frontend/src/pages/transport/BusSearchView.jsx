import React, { useState } from 'react';
import { Bus, ArrowLeftRight, Calendar, Search, Loader2 } from 'lucide-react';
import { transportV2Api, extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';
import ServiceMaintenance from '../../components/common/ServiceMaintenance';
import LocationAutocomplete from './LocationAutocomplete';

const BusSearchView = ({ onSelectForBooking }) => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [form, setForm] = useState({
    originCity: 'AMD',
    destinationCity: 'BOM',
    departureDate: tomorrow,
    passengers: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  const runSearch = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await transportV2Api.searchBuses({
        ...form,
        originCity: form.originCity.split(' - ')[0].trim(),
        destinationCity: form.destinationCity.split(' - ')[0].trim(),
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
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="BUS"
              label="Boarding City"
              value={form.originCity}
              onChange={(code) => setForm((p) => ({ ...p, originCity: code }))}
              placeholder="e.g. Ahmedabad"
            />
          </div>
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, originCity: p.destinationCity, destinationCity: p.originCity }))}
              className="p-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-teal-50 text-teal-700"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="BUS"
              label="Destination City"
              value={form.destinationCity}
              onChange={(code) => setForm((p) => ({ ...p, destinationCity: code }))}
              placeholder="e.g. Mumbai"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Travel Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.departureDate}
                onChange={(e) => setForm((p) => ({ ...p, departureDate: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Seats</label>
            <input
              type="number"
              min={1}
              max={6}
              value={form.passengers}
              onChange={(e) => setForm((p) => ({ ...p, passengers: Number(e.target.value || 1) }))}
              className="w-full px-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
            />
          </div>
          <div className="md:col-span-2">
            <Button className="w-full py-2.5" onClick={runSearch} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search Buses
            </Button>
          </div>
        </div>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm">{error}</div>}

      {response && !provider?.configured && (
        <ServiceMaintenance
          icon={Bus}
          statusLabel="Under Development"
          title="Bus Booking Under Development"
          description="Our team is working on live bus inventory, seat selection and secure booking. This service will be available soon."
          onBack={() => setResponse(null)}
          backLabel="Modify Search"
        />
      )}

      {response && provider?.configured && results.map((b) => (
        <div key={b.offerId} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <Bus className="w-4 h-4 text-teal-600" />
              <h3 className="font-extrabold text-slate-900">{b.operatorName}</h3>
              <Badge tone="teal">{b.ac ? 'AC' : 'Non-AC'}</Badge>
              <Badge tone="slate">{b.sleeper ? 'Sleeper' : 'Seater'}</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1">{b.busType} · {b.departureTime} → {b.arrivalTime} ({b.duration})</p>
            <p className="text-xs text-slate-500 mt-1">{b.availableSeats} seats available</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xl font-extrabold text-slate-900">{formatCurrency(b.fare)}</span>
            <Button size="sm" onClick={() => onSelectForBooking({
              mode: 'BUS',
              providerOfferId: b.offerId,
              originCode: form.originCity,
              destinationCode: form.destinationCity,
              journeyDate: form.departureDate,
              operatorName: b.operatorName,
              busType: b.busType,
              baseFare: Number(b.fare || 0) * Number(form.passengers || 1),
              taxes: 0,
              convenienceFee: 30,
              providerFee: 0,
              passengersCount: Number(form.passengers || 1),
            })}>Select Seats</Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BusSearchView;
