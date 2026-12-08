import React, { useState } from 'react';
import {
  Plane, ArrowLeftRight, Calendar, Search,
  Clock, Loader2, RefreshCw
} from 'lucide-react';
import { transportV2Api, extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';
import ServiceMaintenance from '../../components/common/ServiceMaintenance';
import LocationAutocomplete from './LocationAutocomplete';

const addDays = (dateStr, off) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + off);
  return d.toISOString().split('T')[0];
};

const FlightSearchView = ({ onSelectForBooking }) => {
  const tomorrow = addDays(new Date().toISOString().split('T')[0], 2);
  const [form, setForm] = useState({
    tripType: 'ONE_WAY',
    origin: 'AMD',
    destination: 'DEL',
    departureDate: tomorrow,
    returnDate: addDays(tomorrow, 3),
    adults: 1,
    children: 0,
    infants: 0,
    cabinClass: 'economy',
  });
  const [loading, setLoading] = useState(false);
  const [revalidatingId, setRevalidatingId] = useState(null);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);
  const [stopsFilter, setStopsFilter] = useState('ALL');
  const [refundableOnly, setRefundableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('cheapest');

  const runSearch = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await transportV2Api.searchFlights({
        ...form,
        origin: form.origin.split(' - ')[0].trim(),
        destination: form.destination.split(' - ')[0].trim(),
        returnDate: form.tripType === 'ROUND_TRIP' ? form.returnDate : null,
      });
      setResponse(data);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFlight = async (flight) => {
    setRevalidatingId(flight.offerId);
    try {
      const fresh = await transportV2Api.revalidateFlight(flight.offerId).catch(() => flight);
      const chosen = fresh || flight;
      onSelectForBooking({
        mode: 'FLIGHT',
        providerOfferId: chosen.offerId,
        originCode: chosen.originAirport,
        destinationCode: chosen.destinationAirport,
        journeyDate: form.departureDate,
        returnDate: form.tripType === 'ROUND_TRIP' ? form.returnDate : null,
        airlineName: chosen.airlineName,
        airlineCode: chosen.airlineCode,
        flightNumber: chosen.flightNumber,
        cabinClass: form.cabinClass,
        tripType: form.tripType,
        departureTime: chosen.departureTime,
        arrivalTime: chosen.arrivalTime,
        duration: chosen.duration,
        baseFare: Number(chosen.baseFare || chosen.totalFare || 0),
        taxes: Number(chosen.taxes || 0),
        convenienceFee: 199,
        providerFee: 0,
        passengersCount: Number(form.adults) + Number(form.children) + Number(form.infants),
      });
    } finally {
      setRevalidatingId(null);
    }
  };

  const results = (response?.results || []).filter((f) => {
    if (stopsFilter === 'NON_STOP' && f.stops > 0) return false;
    if (stopsFilter === 'ONE_STOP' && f.stops > 1) return false;
    if (refundableOnly && !f.refundable) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'cheapest') return Number(a.totalFare || 0) - Number(b.totalFare || 0);
    return String(a.departureTime || '').localeCompare(String(b.departureTime || ''));
  });

  const provider = response?.provider;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          {['ONE_WAY', 'ROUND_TRIP'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setForm((p) => ({ ...p, tripType: t }))}
              className={`px-3.5 py-1.5 rounded-full border transition ${
                form.tripType === t ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {t === 'ONE_WAY' ? 'One Way' : 'Round Trip'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="FLIGHT"
              label="From Airport"
              value={form.origin}
              onChange={(code) => setForm((p) => ({ ...p, origin: code }))}
              placeholder="e.g. AMD or DEL"
            />
          </div>
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, origin: p.destination, destination: p.origin }))}
              className="p-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-teal-50 text-teal-700"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="FLIGHT"
              label="To Airport"
              value={form.destination}
              onChange={(code) => setForm((p) => ({ ...p, destination: code }))}
              placeholder="e.g. DEL or BOM"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Departure</label>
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
          {form.tripType === 'ROUND_TRIP' && (
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Return</label>
              <input
                type="date"
                min={form.departureDate}
                value={form.returnDate}
                onChange={(e) => setForm((p) => ({ ...p, returnDate: e.target.value }))}
                className="w-full px-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
          )}
          <div className={form.tripType === 'ROUND_TRIP' ? 'md:col-span-1' : 'md:col-span-3'}>
            <Button className="w-full py-2.5" onClick={runSearch} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div>
            <label className="font-bold text-slate-500 block mb-1">Adults</label>
            <input type="number" min={1} max={9} value={form.adults} onChange={(e) => setForm((p) => ({ ...p, adults: Number(e.target.value || 1) }))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold" />
          </div>
          <div>
            <label className="font-bold text-slate-500 block mb-1">Children</label>
            <input type="number" min={0} max={9} value={form.children} onChange={(e) => setForm((p) => ({ ...p, children: Number(e.target.value || 0) }))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold" />
          </div>
          <div>
            <label className="font-bold text-slate-500 block mb-1">Infants</label>
            <input type="number" min={0} max={4} value={form.infants} onChange={(e) => setForm((p) => ({ ...p, infants: Number(e.target.value || 0) }))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold" />
          </div>
          <div>
            <label className="font-bold text-slate-500 block mb-1">Cabin Class</label>
            <select value={form.cabinClass} onChange={(e) => setForm((p) => ({ ...p, cabinClass: e.target.value }))} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold">
              <option value="economy">Economy</option>
              <option value="premium_economy">Premium Economy</option>
              <option value="business">Business</option>
              <option value="first">First Class</option>
            </select>
          </div>
        </div>
      </div>

      {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm">{error}</div>}

      {response && !provider?.configured && (
        <ServiceMaintenance
          icon={Plane}
          statusLabel="In Development"
          title="Flight Booking Coming Soon"
          description="We are working on bringing a seamless flight booking experience to Voyager. Flight booking will be available here soon."
          onBack={() => setResponse(null)}
          backLabel="Modify Search"
        />
      )}

      {response && provider?.configured && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <select value={stopsFilter} onChange={(e) => setStopsFilter(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold">
                <option value="ALL">All Stops</option>
                <option value="NON_STOP">Non-Stop Only</option>
                <option value="ONE_STOP">Up to 1 Stop</option>
              </select>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700">
                <input type="checkbox" checked={refundableOnly} onChange={(e) => setRefundableOnly(e.target.checked)} />
                Refundable Only
              </label>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-500">{results.length} offers</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold">
                <option value="cheapest">Cheapest First</option>
                <option value="departure">Earliest Departure</option>
              </select>
            </div>
          </div>

          {results.map((f) => (
            <div key={f.offerId} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-700">
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-extrabold text-slate-900">{f.airlineName} <span className="text-xs font-normal text-slate-500">{f.flightNumber}</span></p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge tone={f.stops === 0 ? 'teal' : 'amber'}>{f.stops === 0 ? 'Non-stop' : `${f.stops} stop(s)`}</Badge>
                    {f.refundable && <Badge tone="teal">Refundable</Badge>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div>
                  <p className="font-extrabold text-slate-900">{f.departureTime?.slice(11, 16) || f.departureTime}</p>
                  <p className="text-xs text-slate-500">{f.originAirport}</p>
                </div>
                <div className="text-center text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5 mx-auto mb-0.5" />
                  {f.duration}
                </div>
                <div>
                  <p className="font-extrabold text-slate-900">{f.arrivalTime?.slice(11, 16) || f.arrivalTime}</p>
                  <p className="text-xs text-slate-500">{f.destinationAirport}</p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                <div className="text-right">
                  <p className="text-xl font-extrabold text-slate-900">{formatCurrency(f.totalFare)}</p>
                  <p className="text-[11px] text-slate-500">{f.fareFamily} · {f.changePolicy}</p>
                </div>
                <Button size="sm" onClick={() => handleSelectFlight(f)} disabled={revalidatingId === f.offerId}>
                  {revalidatingId === f.offerId ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Revalidating...</> : 'Select & Revalidate'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FlightSearchView;
