import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Sun, Users, Building2, Utensils,
  Sparkles, Car, ArrowRight, Clock, Star, Compass, Info
} from 'lucide-react';
import { catalogueApi, reviewApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDestinationImage, formatCurrency, recordRecentlyViewed, handleImgError } from '../../utils/formatters';
import { getAssetImage, getFoodImage } from '../../services/assetHydration';
import { Button, Badge, ErrorState } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const DestinationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [destination, setDestination] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [transports, setTransports] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('hotels');

  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [dest, h, f, a, t, r] = await Promise.all([
          catalogueApi.getDestinationById(id),
          catalogueApi.getHotelsByDestination(id),
          catalogueApi.getFoodByDestination(id),
          catalogueApi.getActivitiesByDestination(id),
          catalogueApi.searchTransports({ destinationId: id }),
          reviewApi.getReviews('DESTINATION', id).catch(() => []),
        ]);
        if (!dest) throw new Error('Destination not found.');
        setDestination(dest);
        recordRecentlyViewed(dest);
        setHotels(Array.isArray(h) ? h : []);
        setFood(Array.isArray(f) ? f : []);
        setActivities(Array.isArray(a) ? a : []);
        setTransports(Array.isArray(t) ? t : []);
        setReviews(Array.isArray(r) ? r : []);
      } catch (err) {
        setError(extractErrorMessage(err, 'Unable to load destination details.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    setSubmittingRev(true);
    try {
      const created = await reviewApi.addReview({
        targetType: 'DESTINATION',
        targetId: Number(id),
        rating: revRating,
        comment: revComment.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setRevComment('');
      showToast('Review submitted!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="min-h-screen pt-28 px-4 max-w-2xl mx-auto">
        <ErrorState message={error || 'Destination not found'} onRetry={() => navigate('/destinations')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16">
      <div className="relative h-80 bg-slate-900">
        <img
          src={getDestinationImage(destination.destinationName, destination.imageUrl, destination.destinationId)}
          alt={destination.destinationName}
          onError={handleImgError}
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-8">
          <Link to="/destinations" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80 hover:text-white w-fit">
            <ArrowLeft className="w-4 h-4" /> Back to Destinations
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-300 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {[destination.state, destination.region, destination.country].filter(Boolean).join(' · ')}
              </p>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-white">{destination.destinationName}</h1>
            </div>
            <Button variant="coral" size="lg" onClick={() => navigate(`/plan-trip?destinationId=${destination.destinationId}`)}>
              Plan a Trip to {destination.destinationName} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Rich Destination Overview */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 mb-2">About {destination.destinationName}</h2>
              {destination.shortIntro && <p className="text-sm font-semibold text-teal-700 mb-2">{destination.shortIntro}</p>}
              <p className="text-sm text-slate-600 leading-relaxed">{destination.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {destination.attractions && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Popular Attractions</p>
                  <p className="font-medium text-slate-800">{destination.attractions}</p>
                </div>
              )}
              {destination.famousCuisines && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Famous Local Cuisines</p>
                  <p className="font-medium text-slate-800">{destination.famousCuisines}</p>
                </div>
              )}
              {destination.cultureTraditions && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Culture &amp; Traditions</p>
                  <p className="font-medium text-slate-800">{destination.cultureTraditions}</p>
                </div>
              )}
              {destination.localTransportInfo && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Getting Around</p>
                  <p className="font-medium text-slate-800">{destination.localTransportInfo}</p>
                </div>
              )}
            </div>

            {destination.travelTips && (
              <div className="flex items-start gap-2.5 bg-teal-50/70 border border-teal-200 rounded-xl p-4 text-xs text-teal-900">
                <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <div><strong>Travel Tip:</strong> {destination.travelTips}</div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 space-y-3.5 text-sm h-fit">
            <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2">Quick Facts</h3>
            <div className="flex justify-between"><span className="text-slate-500 flex items-center gap-1.5"><Sun className="w-4 h-4 text-amber-500" /> Best Season</span><span className="font-bold">{destination.bestSeason || 'All Year'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500 flex items-center gap-1.5"><Clock className="w-4 h-4 text-teal-600" /> Ideal Duration</span><span className="font-bold">{destination.idealDuration || '3-4 Days'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Budget Range</span><span className="font-bold">{destination.budgetRange || 'Flexible'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Climate</span><span className="font-bold">{destination.climate || 'Pleasant'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500 flex items-center gap-1.5"><Users className="w-4 h-4 text-teal-600" /> Crowd Level</span><span className="font-bold">{destination.crowdLevel || 'Moderate'}</span></div>
            {destination.nearbyAttractions && (
              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><Compass className="w-3.5 h-3.5" /> Nearby</p>
                <p className="text-xs text-slate-700">{destination.nearbyAttractions}</p>
              </div>
            )}
          </div>
        </div>

        {/* Catalogue Tabs */}
        <div>
          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { id: 'hotels', label: `Hotels (${hotels.length})`, icon: Building2 },
              { id: 'dining', label: `Dining (${food.length})`, icon: Utensils },
              { id: 'activities', label: `Activities (${activities.length})`, icon: Sparkles },
              { id: 'transport', label: `Transport (${transports.length})`, icon: Car },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    tab === t.id ? 'bg-slate-900 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}>
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {tab === 'hotels' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {hotels.map((h) => (
                <div key={h.hotelId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                  <img src={h.imageUrl || getAssetImage('hotels', h.hotelId)} alt={h.hotelName} loading="lazy" onError={handleImgError} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-1">
                      <Badge tone="teal">{h.hotelType || h.city || destination.destinationName}</Badge>
                      {h.starRating && <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-500" /> {h.starRating}</span>}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{h.hotelName}</h3>
                    <p className="text-xs text-slate-500 mb-2">{h.address || 'Central location'}</p>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-4 flex-1">{h.description}</p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{formatCurrency(h.costPerNight)}<span className="text-xs font-normal text-slate-500">/night</span></span>
                      <Link to={`/hotel/${h.hotelId}`} className="text-xs font-bold text-teal-600 hover:underline">View Hotel</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'dining' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {food.map((f) => (
                <div key={f.foodId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                  <img src={f.imageUrl || getFoodImage(f.cuisineType, f.foodType, f.foodId)} alt={f.restaurantName} loading="lazy" onError={handleImgError} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <Badge tone="coral">{f.cuisineType || 'Dining'}</Badge>
                      {f.vegetarian && <Badge tone="emerald">Veg</Badge>}
                      {f.jainAvailable && <Badge tone="teal">Jain</Badge>}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{f.restaurantName}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2 my-2 flex-1">{f.description}</p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{formatCurrency(f.cost)}<span className="text-xs font-normal text-slate-500">/meal</span></span>
                      <span className="text-xs text-slate-400">{f.foodType}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'activities' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {activities.map((a) => (
                <div key={a.activityId} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
                  <img src={a.imageUrl || getAssetImage('activities', a.activityId)} alt={a.activityName} loading="lazy" onError={handleImgError} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col">
                    <Badge tone="teal" className="w-fit mb-1.5">{a.category || 'Experience'}</Badge>
                    <h3 className="text-base font-bold text-slate-900 mb-1">{a.activityName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mb-2"><Clock className="w-3.5 h-3.5" /> {a.durationHours || 2} hrs · {a.location}</p>
                    <p className="text-xs text-slate-600 line-clamp-2 mb-4 flex-1">{a.description || a.notes}</p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{formatCurrency(a.costs)}<span className="text-xs font-normal text-slate-500">/person</span></span>
                      <Link to={`/activity/${a.activityId}`} className="text-xs font-bold text-teal-600 hover:underline">Details</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'transport' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {transports.map((t) => (
                <div key={t.transportId} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img src={t.imageUrl || getAssetImage('transport', t.transportId)} alt={t.transportMode} onError={handleImgError} className="w-20 h-16 rounded-xl object-cover shrink-0" />
                    <div>
                      <Badge tone="navy" className="mb-1">{t.transportMode}</Badge>
                      <h3 className="font-bold text-slate-900 text-sm">{t.providerName}</h3>
                      <p className="text-xs text-slate-500">{t.vehicleType || t.vehicleNumber || 'Estimated Option'}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold text-slate-900">{formatCurrency(t.cost)}</p>
                    <p className="text-[11px] text-slate-400">per passenger</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900">Traveler Reviews ({reviews.length})</h2>
          {isAuthenticated && (
            <form onSubmit={handleAddReview} className="bg-slate-50 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
              <select value={revRating} onChange={(e) => setRevRating(Number(e.target.value))}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
              </select>
              <input type="text" required placeholder={`Share your experience in ${destination.destinationName}...`}
                value={revComment} onChange={(e) => setRevComment(e.target.value)}
                className="flex-1 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <Button type="submit" disabled={submittingRev}>{submittingRev ? 'Posting...' : 'Post Review'}</Button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="border border-slate-100 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">{r.reviewerName}</span>
                  <div className="flex items-center gap-2">
                    {r.isDemo && <Badge tone="slate">Demo</Badge>}
                    <span className="text-xs font-bold text-amber-600">★ {r.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DestinationDetail;
