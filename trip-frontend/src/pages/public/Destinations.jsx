import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Heart, ArrowRight, Sun, Users } from 'lucide-react';
import { catalogueApi, wishlistApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDestinationImage, formatCurrency } from '../../utils/formatters';
import { Button, SkeletonCard, EmptyState, ErrorState } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const Destinations = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [seasonFilter, setSeasonFilter] = useState('ALL');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await catalogueApi.getDestinations();
      setDestinations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load destinations.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const states = ['ALL', ...new Set(destinations.map((d) => d.state).filter(Boolean))];
  const seasons = ['ALL', ...new Set(destinations.map((d) => d.bestSeason).filter(Boolean))];

  const filtered = destinations.filter((d) => {
    const q = query.trim().toLowerCase();
    const matchQuery = !q ||
      d.destinationName?.toLowerCase().includes(q) ||
      d.state?.toLowerCase().includes(q) ||
      d.description?.toLowerCase().includes(q);
    const matchState = stateFilter === 'ALL' || d.state === stateFilter;
    const matchSeason = seasonFilter === 'ALL' || d.bestSeason === seasonFilter;
    return matchQuery && matchState && matchSeason;
  });

  const handleSave = async (id) => {
    if (!isAuthenticated) {
      showToast('Sign in to save destinations to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    try {
      await wishlistApi.add('DESTINATION', id);
      showToast('Destination saved to wishlist!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16">
      <div className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-400 mb-2">Explore India &amp; Beyond</p>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Destinations Directory</h1>
          <p className="text-slate-300 text-sm max-w-2xl mb-8">
            Browse curated destinations backed by real hotel, dining, activity, and transport catalogues.
          </p>

          <div className="bg-white rounded-2xl p-3 grid grid-cols-1 md:grid-cols-4 gap-3 text-slate-900 shadow-xl">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by destination or state..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
            >
              {states.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All States / Regions' : s}</option>)}
            </select>
            <select
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium"
            >
              {seasons.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'Any Best Season' : s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No destinations match your filters"
            description="Try clearing your search or selecting another state or season."
            action={<Button variant="outline" onClick={() => { setQuery(''); setStateFilter('ALL'); setSeasonFilter('ALL'); }}>Reset Filters</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((dest, idx) => (
              <div key={dest.destinationId} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col">
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={getDestinationImage(dest.destinationName, dest.imageUrl, idx)}
                    alt={dest.destinationName}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleSave(dest.destinationId)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-700 hover:text-orange-500 flex items-center justify-center shadow"
                  >
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-bold text-teal-600 uppercase tracking-wider mb-1">
                    {[dest.state, dest.country].filter(Boolean).join(', ')}
                  </p>
                  <h2 className="text-xl font-extrabold text-slate-900 mb-2">{dest.destinationName}</h2>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-4 flex-1">
                    {dest.description || `Explore stays, dining, and curated activities in ${dest.destinationName}.`}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 mb-5">
                    {dest.bestSeason && <span className="inline-flex items-center gap-1"><Sun className="w-3.5 h-3.5 text-amber-500" /> {dest.bestSeason}</span>}
                    {dest.crowdLevel && <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-teal-600" /> {dest.crowdLevel} crowd</span>}
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      {dest.startingPrice ? (
                        <span className="text-base font-extrabold text-slate-900">{formatCurrency(dest.startingPrice)}</span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">Custom Package</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/destinations/${dest.destinationId}`)}>
                        Details
                      </Button>
                      <Button size="sm" onClick={() => navigate(`/plan-trip?destinationId=${dest.destinationId}`)}>
                        Plan Trip <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Destinations;
