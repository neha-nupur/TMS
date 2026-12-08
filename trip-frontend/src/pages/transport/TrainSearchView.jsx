import React, { useState } from 'react';
import {
  ArrowLeftRight, Calendar, Search, Train,
  Clock, Filter, Info, ChevronDown, ChevronUp, Loader2, RefreshCw, X
} from 'lucide-react';
import { transportV2Api, extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';
import ServiceMaintenance from '../../components/common/ServiceMaintenance';
import LocationAutocomplete from './LocationAutocomplete';

const POPULAR_ROUTES = [
  { from: 'ADI', to: 'NDLS', label: 'Ahmedabad → New Delhi' },
  { from: 'NDLS', to: 'CNB', label: 'New Delhi → Kanpur' },
  { from: 'MMCT', to: 'ADI', label: 'Mumbai → Ahmedabad' },
  { from: 'SBC', to: 'MAS', label: 'Bengaluru → Chennai' },
];

const QUOTAS = [
  { code: 'GN', label: 'General (GN)' },
  { code: 'TQ', label: 'Tatkal (TQ)' },
  { code: 'LD', label: 'Ladies (LD)' },
  { code: 'SS', label: 'Senior Citizen (SS)' },
];

const CLASSES = ['ALL', '1A', '2A', '3A', '3E', 'SL', 'CC', 'EC', '2S'];

const STATUS_BADGE = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  RAC: 'bg-amber-50 text-amber-700 border-amber-200',
  WAITLIST: 'bg-orange-50 text-orange-700 border-orange-200',
  REGRET: 'bg-rose-50 text-rose-700 border-rose-200',
  NOT_AVAILABLE: 'bg-slate-100 text-slate-500 border-slate-200',
  UNKNOWN: 'bg-slate-100 text-slate-600 border-slate-200',
};

const addDays = (dateStr, offset) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
};

const TrainSearchView = ({ onSelectForBooking }) => {
  const tomorrow = addDays(new Date().toISOString().split('T')[0], 1);
  const [form, setForm] = useState({
    fromStation: 'ADI',
    toStation: 'NDLS',
    journeyDate: tomorrow,
    passengers: 1,
    travelClass: 'ALL',
    quota: 'GN',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);
  const [sortBy, setSortBy] = useState('departure');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [acOnly, setAcOnly] = useState(false);
  const [classFilter, setClassFilter] = useState('ALL');
  const [expandedTrain, setExpandedTrain] = useState(null);
  const [schedules, setSchedules] = useState({});
  const [loadingSchedule, setLoadingSchedule] = useState(null);

  const [detailModal, setDetailModal] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const runSearch = async (overrideDate) => {
    const targetDate = overrideDate || form.journeyDate;
    setError('');
    setLoading(true);
    try {
      const data = await transportV2Api.searchTrains({
        fromStation: form.fromStation.split(' - ')[0].trim(),
        toStation: form.toStation.split(' - ')[0].trim(),
        journeyDate: targetDate,
        passengers: Number(form.passengers || 1),
        travelClass: form.travelClass === 'ALL' ? null : form.travelClass,
        quota: form.quota,
      });
      if (overrideDate) setForm((p) => ({ ...p, journeyDate: overrideDate }));
      setResponse(data);
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const toggleSchedule = async (trainNumber) => {
    if (expandedTrain === trainNumber) {
      setExpandedTrain(null);
      return;
    }
    setExpandedTrain(trainNumber);
    if (!schedules[trainNumber]) {
      setLoadingSchedule(trainNumber);
      try {
        const stops = await transportV2Api.getTrainSchedule(trainNumber);
        setSchedules((prev) => ({ ...prev, [trainNumber]: Array.isArray(stops) ? stops : [] }));
      } catch {
        setSchedules((prev) => ({ ...prev, [trainNumber]: [] }));
      } finally {
        setLoadingSchedule(null);
      }
    }
  };

  const openClassDetail = async (train, cls) => {
    const fromCode = train.departureStationCode || form.fromStation.split(' - ')[0].trim();
    const toCode = train.arrivalStationCode || form.toStation.split(' - ')[0].trim();
    setDetailModal({ train, cls, availability: null, fare: null, error: '' });
    setLoadingDetail(true);
    try {
      const [avail, fare] = await Promise.all([
        transportV2Api.getTrainAvailability(train.trainNumber, {
          from: fromCode,
          to: toCode,
          date: form.journeyDate,
          travelClass: cls.classCode,
          quota: cls.quota || form.quota,
        }).catch((err) => ({ error: extractErrorMessage(err) })),
        transportV2Api.getTrainFare(train.trainNumber, {
          from: fromCode,
          to: toCode,
          travelClass: cls.classCode,
          quota: cls.quota || form.quota,
        }).catch(() => null),
      ]);
      setDetailModal({
        train,
        cls,
        availability: avail?.error ? null : avail,
        fare,
        error: avail?.error || '',
      });
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSwap = () => {
    setForm((p) => ({ ...p, fromStation: p.toStation, toStation: p.fromStation }));
  };

  const dateStrip = [-1, 0, 1, 2, 3, 4, 5].map((off) => addDays(form.journeyDate, off));
  const results = response?.results || [];
  const provider = response?.provider;
  const errorType = provider?.errorType;

  const filteredResults = results
    .filter((t) => {
      if (acOnly && !t.classes?.some((c) => ['1A', '2A', '3A', '3E', 'CC', 'EC'].includes(c.classCode))) return false;
      if (classFilter !== 'ALL' && !t.classes?.some((c) => c.classCode === classFilter)) return false;
      if (onlyAvailable && !t.classes?.some((c) => c.availabilityStatus === 'AVAILABLE')) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'arrival') return String(a.arrivalTime || '').localeCompare(String(b.arrivalTime || ''));
      if (sortBy === 'duration') return Number(a.durationMinutes || 9999) - Number(b.durationMinutes || 9999);
      if (sortBy === 'fare_asc') {
        const minA = Math.min(...(a.classes || []).map((c) => Number(c.fare || 999999)));
        const minB = Math.min(...(b.classes || []).map((c) => Number(c.fare || 999999)));
        return minA - minB;
      }
      return String(a.departureTime || '').localeCompare(String(b.departureTime || ''));
    });

  return (
    <div className="space-y-6">
      {/* Train Search Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="TRAIN"
              label="From Station"
              value={form.fromStation}
              onChange={(code) => setForm((p) => ({ ...p, fromStation: code }))}
              placeholder="e.g. ADI or Ahmedabad"
            />
          </div>
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap stations"
              className="p-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-teal-50 text-teal-700 transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
          <div className="md:col-span-3">
            <LocationAutocomplete
              mode="TRAIN"
              label="To Station"
              value={form.toStation}
              onChange={(code) => setForm((p) => ({ ...p, toStation: code }))}
              placeholder="e.g. NDLS or New Delhi"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Journey Date</label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={form.journeyDate}
                onChange={(e) => setForm((p) => ({ ...p, journeyDate: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50"
              />
            </div>
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Pax</label>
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
            <Button className="w-full py-2.5" onClick={() => runSearch()} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search Trains
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">Class:</span>
            <select
              value={form.travelClass}
              onChange={(e) => setForm((p) => ({ ...p, travelClass: e.target.value }))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
            >
              {CLASSES.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Classes' : c}</option>)}
            </select>
            <span className="font-bold text-slate-500 ml-2">Quota:</span>
            <select
              value={form.quota}
              onChange={(e) => setForm((p) => ({ ...p, quota: e.target.value }))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
            >
              {QUOTAS.map((q) => <option key={q.code} value={q.code}>{q.label}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-semibold">Popular:</span>
            {POPULAR_ROUTES.map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => setForm((p) => ({ ...p, fromStation: r.from, toStation: r.to }))}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-700 font-semibold transition"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-sm font-medium">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((sk) => (
            <div key={sk} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse space-y-3">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-12 bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {!loading && response && (
        <>
          {/* Top Summary & Horizontal Date Navigator */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Train className="w-4 h-4 text-teal-600" />
                <span>{form.fromStation} → {form.toStation}</span>
                <Badge tone="teal">{form.quota}</Badge>
                <span className="text-slate-500 font-normal">· {form.passengers} Traveler(s)</span>
              </div>
              <div className="text-xs text-slate-500">
                {errorType === 'OK' ? `${filteredResults.length} train(s) found` : provider?.providerName}
                {' · '}Updated {provider?.lastUpdated?.slice(11, 19) || 'now'}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 pt-2 border-t border-slate-100">
              {dateStrip.map((d) => {
                const active = d === form.journeyDate;
                const parsed = new Date(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => runSearch(d)}
                    className={`py-2 px-1 rounded-xl text-center border text-xs transition ${
                      active ? 'bg-teal-600 text-white border-teal-600 font-bold' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                    }`}
                  >
                    <div className="opacity-80">{parsed.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
                    <div>{parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Distinct Non-Result States (In-app maintenance state, zero external redirects) */}
          {(!provider?.configured || ['AUTH_ERROR', 'RATE_LIMITED', 'TIMEOUT', 'UNAVAILABLE', 'BAD_REQUEST'].includes(errorType)) ? (
            <ServiceMaintenance
              icon={Train}
              statusLabel="Temporarily Unavailable"
              title="Live Train Information Temporarily Unavailable"
              description={provider?.statusMessage || 'Live train information is temporarily unavailable. Please try again later.'}
              onBack={() => setResponse(null)}
              backLabel="Back to Search"
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-teal-600" /> Filters
                  </span>
                  <button
                    type="button"
                    onClick={() => { setAcOnly(false); setOnlyAvailable(false); setClassFilter('ALL'); }}
                    className="text-xs font-bold text-teal-600 hover:underline"
                  >
                    Reset
                  </button>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input type="checkbox" checked={acOnly} onChange={(e) => setAcOnly(e.target.checked)} />
                  AC Classes Only
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
                  Available Seats Only
                </label>
                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Travel Class</label>
                  <select
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  >
                    {CLASSES.map((c) => <option key={c} value={c}>{c === 'ALL' ? 'All Classes' : c}</option>)}
                  </select>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-500 mb-1">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="departure">Departure Time</option>
                    <option value="arrival">Arrival Time</option>
                    <option value="duration">Fastest Duration</option>
                    <option value="fare_asc">Lowest Fare</option>
                  </select>
                </div>
              </aside>

              <div className="lg:col-span-9 space-y-4">
                {filteredResults.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                    No trains are available for this route and date.
                  </div>
                ) : filteredResults.map((t) => (
                  <div key={t.trainNumber} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-extrabold text-slate-900">{t.trainName}</h3>
                          <Badge tone="slate">#{t.trainNumber}</Badge>
                          {t.trainType && <Badge tone="teal">{t.trainType}</Badge>}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Runs on: {t.runningDays?.length ? t.runningDays.join(', ') : 'Check schedule'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSchedule(t.trainNumber)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:underline"
                      >
                        Route &amp; Schedule {expandedTrain === t.trainNumber ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 items-center gap-4 bg-slate-50 rounded-xl p-3 text-center sm:text-left">
                      <div>
                        <p className="text-lg font-extrabold text-slate-900">{t.departureTime || '—'}</p>
                        <p className="text-xs font-semibold text-slate-600">{t.departureStationCode} · {t.departureDate}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {t.duration || '—'}
                        </p>
                        <div className="h-px bg-slate-300 my-1" />
                        <p className="text-[11px] text-slate-400">Click class to view availability &amp; fare</p>
                      </div>
                      <div className="sm:text-right">
                        <p className="text-lg font-extrabold text-slate-900">{t.arrivalTime || '—'}</p>
                        <p className="text-xs font-semibold text-slate-600">{t.arrivalStationCode} · {t.arrivalDate}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(t.classes || []).map((c) => {
                        const badgeCls = STATUS_BADGE[c.availabilityStatus] || STATUS_BADGE.UNKNOWN;
                        return (
                          <button
                            key={c.classCode}
                            type="button"
                            onClick={() => openClassDetail(t, c)}
                            className={`text-left p-3 rounded-xl border transition hover:ring-2 hover:ring-teal-500 ${badgeCls}`}
                          >
                            <div className="flex items-center justify-between font-extrabold text-sm">
                              <span>{c.classCode} · {c.className}</span>
                              {c.fare != null && <span>{formatCurrency(c.fare)}</span>}
                            </div>
                            <p className="text-xs font-bold mt-1">{c.statusText || c.availabilityStatus}</p>
                            <p className="text-[10px] opacity-75 mt-0.5">{c.quota || form.quota}</p>
                          </button>
                        );
                      })}
                    </div>

                    {expandedTrain === t.trainNumber && (
                      <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-2">
                        <p className="font-bold text-slate-800 flex items-center gap-1">
                          <Info className="w-3.5 h-3.5 text-teal-600" /> Route Stops &amp; Policy
                        </p>
                        {loadingSchedule === t.trainNumber ? (
                          <p className="text-slate-400">Loading route schedule...</p>
                        ) : (schedules[t.trainNumber] || []).length > 0 ? (
                          <div className="max-h-48 overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100">
                            {schedules[t.trainNumber].map((st, idx) => (
                              <div key={`${st.stationCode}-${idx}`} className="px-3 py-2 flex justify-between">
                                <span className="font-semibold">{st.stationName} ({st.stationCode})</span>
                                <span>Arr: {st.arrivalTime || '—'} · Dep: {st.departureTime || '—'} · Day {st.dayNumber || 1}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-500">Detailed stop list unavailable for this train.</p>
                        )}
                        <p className="text-slate-500">{t.cancellationPolicy}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Live Availability & Fare Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <Badge tone="teal">{detailModal.cls.classCode} · {detailModal.cls.className}</Badge>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                  {detailModal.train.trainName} (#{detailModal.train.trainNumber})
                </h3>
                <p className="text-xs text-slate-500">{form.journeyDate} · Quota: {detailModal.cls.quota || form.quota}</p>
              </div>
              <button type="button" onClick={() => setDetailModal(null)} className="p-2 rounded-full hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-teal-600" /></div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Live Availability</p>
                    <p className="font-extrabold text-slate-900">
                      {detailModal.availability?.statusText || detailModal.error || 'Availability temporarily unavailable'}
                    </p>
                    {detailModal.availability?.retrievedAt && (
                      <p className="text-[11px] text-slate-400">Retrieved at {detailModal.availability.retrievedAt.slice(11, 19)}</p>
                    )}
                  </div>
                  <Button size="sm" variant="outline" onClick={() => openClassDetail(detailModal.train, detailModal.cls)}>
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </Button>
                </div>

                {detailModal.availability?.calendar?.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto">
                    {detailModal.availability.calendar.slice(0, 6).map((day) => (
                      <div key={day.date} className="p-2 rounded-lg border border-slate-200 bg-white text-xs">
                        <div className="font-bold text-slate-700">{day.date}</div>
                        <div className="font-extrabold text-teal-700">{day.status}</div>
                      </div>
                    ))}
                  </div>
                )}

                {detailModal.fare?.totalFare != null && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
                    <div className="flex justify-between"><span>Base Fare</span><span>{formatCurrency(detailModal.fare.baseFare)}</span></div>
                    <div className="flex justify-between"><span>Reservation + Superfast + GST</span><span>{formatCurrency(Number(detailModal.fare.reservationCharge || 0) + Number(detailModal.fare.superfastCharge || 0) + Number(detailModal.fare.gst || 0))}</span></div>
                    <div className="flex justify-between font-extrabold text-sm pt-1 border-t border-slate-200">
                      <span>Total Fare</span><span>{formatCurrency(detailModal.fare.totalFare)}</span>
                    </div>
                  </div>
                )}

                {provider?.supportsDirectBooking ? (
                  <Button className="w-full" onClick={() => {
                    onSelectForBooking({
                      mode: 'TRAIN',
                      providerOfferId: detailModal.train.offerId,
                      originCode: detailModal.train.departureStationCode,
                      destinationCode: detailModal.train.arrivalStationCode,
                      journeyDate: form.journeyDate,
                      trainNumber: detailModal.train.trainNumber,
                      trainName: detailModal.train.trainName,
                      travelClass: detailModal.cls.classCode,
                      quota: detailModal.cls.quota || form.quota,
                      availabilityStatus: detailModal.availability?.availabilityStatus || 'UNKNOWN',
                      baseFare: Number(detailModal.fare?.totalFare || detailModal.cls.fare || 0) * Number(form.passengers || 1),
                      taxes: 0,
                      convenienceFee: 35,
                      passengersCount: Number(form.passengers || 1),
                    });
                    setDetailModal(null);
                  }}>Proceed to Passenger Details</Button>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-center">
                    <Badge tone="teal">Under Development</Badge>
                    <h4 className="text-sm font-extrabold text-slate-900">Train Ticket Booking Under Development</h4>
                    <p className="text-xs text-slate-600">
                      Live train information is available. We are working on authorized railway ticket reservation and secure ticket issuance within Voyager.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainSearchView;
