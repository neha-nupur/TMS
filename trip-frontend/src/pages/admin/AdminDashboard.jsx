import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, Users, Calendar, MapPin, Building2, Utensils, Sparkles, Car, Plus, Trash2, Loader2 } from 'lucide-react';
import { adminApi, catalogueApi, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/formatters';
import { Button, Badge } from '../../components/common/UI';

const TABS = [
  { id: 'analytics', label: 'Analytics', icon: Shield },
  { id: 'destinations', label: 'Destinations', icon: MapPin },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'activities', label: 'Activities', icon: Sparkles },
  { id: 'transports', label: 'Transport', icon: Car },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'users', label: 'Users', icon: Users },
];

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [food, setFood] = useState([]);
  const [activities, setActivities] = useState([]);
  const [transports, setTransports] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [an, d, h, f, a, t, b, u] = await Promise.all([
        adminApi.getAnalytics(),
        catalogueApi.getDestinations(),
        catalogueApi.getHotels(),
        catalogueApi.getFood(),
        catalogueApi.getActivities(),
        catalogueApi.getTransports(),
        adminApi.getBookings(),
        adminApi.getUsers(),
      ]);
      setAnalytics(an);
      setDestinations(d);
      setHotels(h);
      setFood(f);
      setActivities(a);
      setTransports(t);
      setBookings(b);
      setUsers(u);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load admin data.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    try {
      if (tab === 'destinations') {
        await adminApi.createDestination({ destinationName: newName, state: newCity, country: 'India', startingPrice: newPrice ? Number(newPrice) : null });
      } else if (tab === 'hotels') {
        await adminApi.createHotel({ hotelName: newName, city: newCity, costPerNight: Number(newPrice || 3000), starRating: 4 });
      } else if (tab === 'food') {
        await adminApi.createFood({ restaurantName: newName, city: newCity, cuisineType: 'Indian', foodType: 'Meal', cost: Number(newPrice || 500) });
      } else if (tab === 'activities') {
        await adminApi.createActivity({ activityName: newName, location: newCity, costs: Number(newPrice || 1200), durationHours: 3 });
      } else if (tab === 'transports') {
        await adminApi.createTransport({ providerName: newName, arrivalCity: newCity, transportMode: 'Cab', cost: Number(newPrice || 1500) });
      }
      setNewName(''); setNewCity(''); setNewPrice('');
      showToast('Catalogue item added!', 'success');
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (type, id) => {
    try {
      if (type === 'destinations') await adminApi.deleteDestination(id);
      if (type === 'hotels') await adminApi.deleteHotel(id);
      if (type === 'food') await adminApi.deleteFood(id);
      if (type === 'activities') await adminApi.deleteActivity(id);
      if (type === 'transports') await adminApi.deleteTransport(id);
      showToast('Deleted item.', 'info');
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const chartData = analytics?.categoryDistribution
    ? Object.entries(analytics.categoryDistribution).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Badge tone="teal" className="mb-1">Protected Admin Console</Badge>
            <h1 className="text-3xl font-extrabold text-slate-900">Platform Management</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold ${
                    tab === t.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}>
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>
        ) : (
          <>
            {tab === 'analytics' && analytics && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { label: 'Total Users', val: analytics.totalUsers },
                    { label: 'Total Bookings', val: analytics.totalBookings },
                    { label: 'Confirmed', val: analytics.confirmedBookings },
                    { label: 'Pending', val: analytics.pendingBookings },
                    { label: 'Revenue', val: formatCurrency(analytics.totalRevenue) },
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <p className="text-xs font-bold text-slate-400 uppercase">{s.label}</p>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1">{s.val}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Bookings by Trip Category</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0f172a" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {['destinations', 'hotels', 'food', 'activities', 'transports'].includes(tab) && (
              <div className="space-y-6">
                <form onSubmit={handleQuickAdd} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input type="text" required placeholder="Name / Provider" value={newName} onChange={(e) => setNewName(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <input type="text" required placeholder="City / State / Location" value={newCity} onChange={(e) => setNewCity(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <input type="number" placeholder="Price (₹)" value={newPrice} onChange={(e) => setNewPrice(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <Button type="submit"><Plus className="w-4 h-4" /> Add Item</Button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr><th className="p-4">ID</th><th className="p-4">Name</th><th className="p-4">Location</th><th className="p-4">Price</th><th className="p-4 text-right">Action</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(tab === 'destinations' ? destinations : tab === 'hotels' ? hotels : tab === 'food' ? food : tab === 'activities' ? activities : transports).map((item) => {
                        const id = item.destinationId || item.hotelId || item.foodId || item.activityId || item.transportId;
                        const name = item.destinationName || item.hotelName || item.restaurantName || item.activityName || item.providerName;
                        const loc = item.state || item.city || item.location || item.arrivalCity || '—';
                        const price = item.startingPrice || item.costPerNight || item.cost || item.costs || 0;
                        return (
                          <tr key={id}>
                            <td className="p-4 font-mono text-xs">{id}</td>
                            <td className="p-4 font-bold text-slate-900">{name}</td>
                            <td className="p-4 text-slate-600">{loc}</td>
                            <td className="p-4 font-semibold">{formatCurrency(price)}</td>
                            <td className="p-4 text-right">
                              <Button size="sm" variant="danger" onClick={() => handleDelete(tab, id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'bookings' && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="p-4">Ref</th><th className="p-4">User</th><th className="p-4">Status</th><th className="p-4">Total</th><th className="p-4">Update</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bookings.map((b) => (
                      <tr key={b.bookingId}>
                        <td className="p-4 font-mono text-xs">{b.bookingReference || `VGR-${b.bookingId}`}</td>
                        <td className="p-4">{b.user?.fullName || b.contactName || 'User'}</td>
                        <td className="p-4"><Badge tone={b.bookingStatus === 'CONFIRMED' ? 'emerald' : b.bookingStatus === 'CANCELLED' ? 'red' : 'amber'}>{b.bookingStatus}</Badge></td>
                        <td className="p-4 font-bold">{formatCurrency(b.totalAmount)}</td>
                        <td className="p-4">
                          <select
                            value={b.bookingStatus || 'PENDING'}
                            onChange={async (e) => {
                              await adminApi.updateBookingStatus(b.bookingId, e.target.value);
                              showToast('Booking status updated', 'success');
                              loadAll();
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'users' && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="p-4">ID</th><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Role</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.userId}>
                        <td className="p-4 font-mono text-xs">{u.userId}</td>
                        <td className="p-4 font-bold">{u.fullName}</td>
                        <td className="p-4 text-slate-600">{u.email}</td>
                        <td className="p-4">
                          <select
                            value={u.role || 'USER'}
                            onChange={async (e) => {
                              await adminApi.updateUserRole(u.userId, e.target.value);
                              showToast('Role updated', 'success');
                              loadAll();
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
