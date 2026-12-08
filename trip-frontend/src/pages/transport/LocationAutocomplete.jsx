import React, { useState, useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react';
import { transportV2Api } from '../../services/api';

const LocationAutocomplete = ({ mode, label, value, onChange, placeholder }) => {
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      transportV2Api.searchLocations(mode, value || '')
        .then((d) => setOptions(Array.isArray(d) ? d : []))
        .catch(() => setOptions([]));
    }, 150);
    return () => clearTimeout(t);
  }, [mode, value, open]);

  return (
    <div ref={wrapRef} className="relative">
      {label && <label className="block text-xs font-bold uppercase text-slate-500 mb-1">{label}</label>}
      <div className="relative">
        <MapPin className="w-4 h-4 text-teal-600 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={value || ''}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          className="w-full pl-9 pr-3 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>
      {open && options.length > 0 && (
        <div className="absolute z-40 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
          {options.map((loc) => (
            <button
              key={`${loc.code}-${loc.name}`}
              type="button"
              onClick={() => {
                onChange(`${loc.code} - ${loc.name}`, loc);
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2.5 hover:bg-teal-50 border-b border-slate-100 last:border-b-0 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{loc.name}</p>
                <p className="text-xs text-slate-500">{loc.city}, {loc.state}</p>
              </div>
              <span className="px-2 py-0.5 text-xs font-extrabold rounded-md bg-teal-50 text-teal-700 border border-teal-200">
                {loc.code}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationAutocomplete;
