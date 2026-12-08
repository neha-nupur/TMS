import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Clock, History, Bookmark, Heart, CreditCard,
  User, HelpCircle, LogOut, Ticket, XCircle, ArrowRight, Loader2, Trash2, Menu, X, Bell, CheckCheck
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { bookingApi, tripPlanApi, wishlistApi, paymentApi, authApi, notificationApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, EmptyState, ConfirmModal } from '../../components/common/UI';

const NAV_ITEMS = [
  { id: 'overview', path: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'my-trips', path: '/dashboard/my-trips', label: 'My Trips', icon: Calendar },
  { id: 'upcoming', path: '/dashboard/upcoming', label: 'Upcoming Trips', icon: Clock },
  { id: 'past', path: '/dashboard/past', label: 'Past Trips', icon: History },
  { id: 'saved', path: '/dashboard/saved', label: 'Saved Trips', icon: Bookmark },
  { id: 'wishlist', path: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
  { id: 'payments', path: '/dashboard/payments', label: 'Payments', icon: CreditCard },
  { id: 'profile', path: '/dashboard/profile', label: 'Profile', icon: User },
  { id: 'support', path: '/dashboard/support', label: 'Support', icon: HelpCircle },
];

const UserDashboard = () => {
  const { user, logout, updateUserLocal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentTab = NAV_ITEMS.find((n) => n.path === location.pathname)?.id || 'overview';

  const [bookings, setBookings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [bookingFilter, setBookingFilter] = useState('ALL');

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    age: user?.age || '',
    gender: user?.gender || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [otpInput, setOtpInput] = useState({ channel: 'EMAIL', code: '', sentNotice: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [b, p, w, pay, notifs] = await Promise.all([
        bookingApi.getMyBookings(),
        tripPlanApi.getMyPlans(),
        wishlistApi.getAll(),
        paymentApi.getMyPayments(),
        notificationApi.getAll().catch(() => []),
      ]);
      setBookings(Array.isArray(b) ? b : []);
      setPlans(Array.isArray(p) ? p : []);
      setWishlist(Array.isArray(w) ? w : []);
      setPayments(Array.isArray(pay) ? pay : []);
      setNotifications(Array.isArray(notifs) ? notifs : []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load dashboard data.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleCancelBooking = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelTarget.booking.bookingId, 'Cancelled by user from dashboard');
      showToast('Booking cancelled.', 'success');
      setCancelTarget(null);
      await loadAll();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleRemoveWishlist = async (id) => {
    try {
      await wishlistApi.remove(id);
      setWishlist((prev) => prev.filter((w) => w.id !== id));
      showToast('Removed from wishlist.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile({
        ...profileForm,
        age: profileForm.age ? parseInt(profileForm.age, 10) : null,
      });
      updateUserLocal(updated);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const now = new Date();
  const confirmedBookings = bookings.filter((b) => b.booking.bookingStatus === 'CONFIRMED');
  const upcomingBookings = confirmedBookings.filter((b) => {
    const d = b.booking.tripPlan?.startDate || b.booking.trip?.startDate;
    return !d || new Date(d) >= now;
  });
  const pastBookings = confirmedBookings.filter((b) => {
    const d = b.booking.tripPlan?.startDate || b.booking.trip?.startDate;
    return d && new Date(d) < now;
  });
  const pendingBookings = bookings.filter((b) => b.booking.bookingStatus === 'PENDING');
  const totalSpent = payments
    .filter((p) => p.paymentStatus === 'SUCCESS')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const chartData = [
    { name: 'Confirmed', count: confirmedBookings.length },
    { name: 'Pending', count: pendingBookings.length },
    { name: 'Cancelled', count: bookings.filter((b) => b.booking.bookingStatus === 'CANCELLED').length },
    { name: 'Saved Plans', count: plans.filter((p) => p.plan.status !== 'BOOKED').length },
  ];

  const renderBookingList = (list, emptyTitle) => (
    list.length === 0 ? (
      <EmptyState
        icon={Calendar}
        title={emptyTitle}
        description="Start a new trip plan to choose your destination, stay, dining, activities, and transport."
        action={<Button onClick={() => navigate('/plan-trip')}>Plan a Trip</Button>}
      />
    ) : (
      <div className="space-y-4">
        {list.map((detail) => {
          const b = detail.booking;
          const status = b.bookingStatus;
          return (
            <div key={b.bookingId} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">{b.bookingReference || `VGR-${b.bookingId}`}</span>
                  <Badge tone={status === 'CONFIRMED' ? 'emerald' : status === 'CANCELLED' ? 'red' : 'amber'}>{status}</Badge>
                  <Badge tone="slate">Payment: {b.paymentStatus || 'PENDING'}</Badge>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {b.tripPlan?.destination?.destinationName || b.trip?.destination || b.trip?.tripTitle || 'Voyager Trip'}
                </h3>
                <p className="text-xs text-slate-500">
                  Booked {formatDate(b.bookingDate)} · {detail.travelers?.length || 1} Traveler(s) · {b.tripPlan?.startDate ? `${formatDate(b.tripPlan.startDate)} → ${formatDate(b.tripPlan.endDate)}` : 'Flexible dates'}
                </p>
                {detail.serviceStatuses && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Object.entries(detail.serviceStatuses).filter(([, v]) => v !== 'NOT_SELECTED').map(([k, v]) => (
                      <span key={k} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold capitalize">
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="text-right mr-2">
                  <p className="text-xs text-slate-400">Total</p>
                  <p className="text-lg font-extrabold text-slate-900">{formatCurrency(b.totalAmount)}</p>
                </div>
                {status !== 'CONFIRMED' && status !== 'CANCELLED' && (
                  <Button size="sm" variant="coral" onClick={() => navigate(`/checkout/${b.bookingId}`)}>
                    <CreditCard className="w-4 h-4" /> Pay Now
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => navigate(`/ticket/${b.bookingId}`)}>
                  <Ticket className="w-4 h-4" /> Ticket
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    const blob = await bookingApi.downloadTicketPdf(b.bookingId);
                    const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `voyager-ticket-${b.bookingReference || b.bookingId}.pdf`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    window.URL.revokeObjectURL(url);
                  }}
                >
                  PDF
                </Button>
                {status !== 'CANCELLED' && (
                  <Button size="sm" variant="danger" onClick={() => setCancelTarget(detail)}>
                    <XCircle className="w-4 h-4" /> Cancel
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-16 flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col fixed top-16 bottom-0 left-0 z-30">
        <div className="p-5 border-b border-slate-100">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">Traveler Portal</p>
          <p className="text-sm font-extrabold text-slate-900 truncate mt-0.5">{user?.fullName}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 sm:p-8 max-w-6xl w-full">
        {/* Mobile Tab Selector */}
        <div className="lg:hidden mb-6 flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
          <span className="font-bold text-slate-900 text-sm capitalize">{currentTab.replace('-', ' ')}</span>
          <button onClick={() => setMobileNav((v) => !v)} className="p-1.5 rounded-lg bg-slate-100">
            {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileNav && (
          <div className="lg:hidden mb-6 bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-2 gap-1">
            {NAV_ITEMS.map((item) => (
              <Link key={item.id} to={item.path} onClick={() => setMobileNav(false)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold ${currentTab === item.id ? 'bg-teal-50 text-teal-700' : 'text-slate-600'}`}>
                {item.label}
              </Link>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-24 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>
        ) : (
          <>
            {currentTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Welcome, {user?.fullName?.split(' ')[0]}</h1>
                    <p className="text-sm text-slate-500">Overview of your bookings, saved plans, and spending.</p>
                  </div>
                  <Button variant="coral" onClick={() => navigate('/plan-trip')}>Plan New Trip <ArrowRight className="w-4 h-4" /></Button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    { label: 'Total Bookings', val: bookings.length },
                    { label: 'Upcoming', val: upcomingBookings.length },
                    { label: 'Completed/Past', val: pastBookings.length },
                    { label: 'Pending Payment', val: pendingBookings.length },
                    { label: 'Total Spending', val: formatCurrency(totalSpent) },
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <p className="text-xs font-bold text-slate-400 uppercase">{s.label}</p>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1">{s.val}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <h2 className="text-base font-bold text-slate-900 mb-4">Trip Activity Summary</h2>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Notifications Panel */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-teal-600" />
                      <h2 className="text-base font-bold text-slate-900">Notifications</h2>
                      {notifications.filter((n) => !n.isRead).length > 0 && (
                        <Badge tone="coral">{notifications.filter((n) => !n.isRead).length} unread</Badge>
                      )}
                    </div>
                    {notifications.some((n) => !n.isRead) && (
                      <button
                        type="button"
                        onClick={async () => {
                          await notificationApi.markAllRead().catch(() => {});
                          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 hover:text-teal-700"
                      >
                        <CheckCheck className="w-4 h-4" /> Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500">No notifications yet. Booking and payment updates will appear here.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-64 overflow-y-auto">
                      {notifications.slice(0, 8).map((n) => (
                        <div
                          key={n.notificationId}
                          onClick={async () => {
                            if (!n.isRead) {
                              await notificationApi.markRead(n.notificationId).catch(() => {});
                              setNotifications((prev) =>
                                prev.map((item) => (item.notificationId === n.notificationId ? { ...item, isRead: true } : item))
                              );
                            }
                          }}
                          className={`p-3.5 rounded-xl border text-sm transition cursor-pointer ${
                            n.isRead ? 'bg-slate-50 border-slate-100 text-slate-600' : 'bg-teal-50/60 border-teal-200 text-slate-900'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold">{n.title}</span>
                            <span className="text-[11px] text-slate-400">{formatDate(n.createdAt)}</span>
                          </div>
                          <p className="text-xs mt-1">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentTab === 'my-trips' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="text-2xl font-extrabold text-slate-900">My Bookings</h1>
                  <div className="flex flex-wrap gap-1.5">
                    {['ALL', 'UPCOMING', 'COMPLETED', 'PENDING', 'CANCELLED'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setBookingFilter(f)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                          bookingFilter === f ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                {renderBookingList(
                  bookingFilter === 'ALL' ? bookings
                    : bookingFilter === 'UPCOMING' ? upcomingBookings
                    : bookingFilter === 'COMPLETED' ? pastBookings
                    : bookingFilter === 'PENDING' ? pendingBookings
                    : bookings.filter((b) => b.booking.bookingStatus === 'CANCELLED'),
                  `No ${bookingFilter.toLowerCase()} bookings`
                )}
              </div>
            )}
            {currentTab === 'upcoming' && renderBookingList(upcomingBookings, 'No upcoming trips')}
            {currentTab === 'past' && renderBookingList(pastBookings, 'No past trips')}

            {currentTab === 'saved' && (
              <div className="space-y-4">
                <h1 className="text-2xl font-extrabold text-slate-900">Saved Trip Plans</h1>
                {plans.filter((p) => p.plan.status !== 'BOOKED').length === 0 ? (
                  <EmptyState title="No saved drafts" description="Save any trip plan during planning to resume it later." action={<Button onClick={() => navigate('/plan-trip')}>Create Trip Plan</Button>} />
                ) : (
                  plans.filter((p) => p.plan.status !== 'BOOKED').map((pd) => (
                    <div key={pd.plan.tripPlanId} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <Badge tone="teal" className="mb-1">{pd.plan.tripCategory}</Badge>
                        <h3 className="font-bold text-slate-900">{pd.plan.planTitle || pd.plan.destination?.destinationName}</h3>
                        <p className="text-xs text-slate-500">Estimated Total: {formatCurrency(pd.priceSummary?.grandTotal)}</p>
                      </div>
                      <Button size="sm" onClick={() => navigate(`/plan-trip?planId=${pd.plan.tripPlanId}`)}>Resume Plan</Button>
                    </div>
                  ))
                )}
              </div>
            )}

            {currentTab === 'wishlist' && (
              <div className="space-y-4">
                <h1 className="text-2xl font-extrabold text-slate-900">My Wishlist</h1>
                {wishlist.length === 0 ? (
                  <EmptyState icon={Heart} title="Your wishlist is empty" description="Save destinations from the Destinations page." action={<Button onClick={() => navigate('/destinations')}>Browse Destinations</Button>} />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlist.map((w) => (
                      <div key={w.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
                        <div>
                          <Badge tone="coral" className="mb-1">{w.itemType}</Badge>
                          <p className="font-bold text-slate-900">{w.itemType} #{w.itemId}</p>
                        </div>
                        <div className="flex gap-2">
                          {w.itemType === 'DESTINATION' && (
                            <Button size="sm" variant="outline" onClick={() => navigate(`/destinations/${w.itemId}`)}>View</Button>
                          )}
                          <Button size="sm" variant="danger" onClick={() => handleRemoveWishlist(w.id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentTab === 'payments' && (
              <div className="space-y-4">
                <h1 className="text-2xl font-extrabold text-slate-900">Payment History</h1>
                {payments.length === 0 ? (
                  <EmptyState icon={CreditCard} title="No payment transactions yet" />
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr><th className="p-4">Order ID</th><th className="p-4">Method</th><th className="p-4">Status</th><th className="p-4">Date</th><th className="p-4 text-right">Amount</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p) => (
                          <tr key={p.paymentId}>
                            <td className="p-4 font-mono text-xs">{p.orderId || `PAY-${p.paymentId}`}</td>
                            <td className="p-4">{p.paymentMethod}</td>
                            <td className="p-4"><Badge tone={p.paymentStatus === 'SUCCESS' ? 'emerald' : 'red'}>{p.paymentStatus}</Badge></td>
                            <td className="p-4">{formatDate(p.paymentDate)}</td>
                            <td className="p-4 text-right font-bold">{formatCurrency(p.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {currentTab === 'profile' && (
              <div className="max-w-xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
                <h1 className="text-2xl font-extrabold text-slate-900">Profile Settings</h1>
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
                    <input type="text" required value={profileForm.fullName} onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone</label>
                    <input type="text" value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Age</label>
                      <input type="number" value={profileForm.age} onChange={(e) => setProfileForm((p) => ({ ...p, age: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gender</label>
                      <select value={profileForm.gender} onChange={(e) => setProfileForm((p) => ({ ...p, gender: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                        <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <Button type="submit" disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Save Changes'}</Button>
                </form>

                {/* Account Verification (Email & Phone OTP) */}
                <div className="pt-5 border-t border-slate-100 space-y-3">
                  <h2 className="text-sm font-extrabold text-slate-900">Account Verification (OTP)</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Badge tone={user?.emailVerified ? 'emerald' : 'amber'}>
                      Email: {user?.emailVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                    <Badge tone={user?.phoneVerified ? 'emerald' : 'amber'}>
                      Phone: {user?.phoneVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          const r = await authApi.sendOtp('EMAIL');
                          setOtpInput({ channel: 'EMAIL', code: '', sentNotice: 'A 6-digit verification code has been sent to your email.' });
                          showToast(r.message, 'info');
                        } catch (e) {
                          showToast(extractErrorMessage(e), 'error');
                        }
                      }}
                    >
                      Send Email OTP
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          const r = await authApi.sendOtp('PHONE', profileForm.phone);
                          setOtpInput({ channel: 'PHONE', code: '', sentNotice: 'A 6-digit verification code has been sent to your phone.' });
                          showToast(r.message, 'info');
                        } catch (e) {
                          showToast(extractErrorMessage(e), 'error');
                        }
                      }}
                    >
                      Send Phone OTP
                    </Button>
                  </div>
                  {otpInput.sentNotice && (
                    <p className="text-xs text-teal-700 font-semibold">{otpInput.sentNotice}</p>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={`Enter ${otpInput.channel} OTP`}
                      value={otpInput.code}
                      onChange={(e) => setOtpInput((p) => ({ ...p, code: e.target.value }))}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                    <Button
                      size="sm"
                      onClick={async () => {
                        try {
                          const updated = await authApi.verifyOtp(otpInput.channel, otpInput.code);
                          updateUserLocal(updated);
                          setOtpInput((p) => ({ ...p, code: '', sentNotice: '' }));
                          showToast(`${otpInput.channel} verified!`, 'success');
                        } catch (e) {
                          showToast(extractErrorMessage(e), 'error');
                        }
                      }}
                    >
                      Verify OTP
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'support' && (
              <div className="max-w-xl bg-white rounded-2xl border border-slate-200 p-8 space-y-4">
                <h1 className="text-2xl font-extrabold text-slate-900">Traveler Support</h1>
                <p className="text-sm text-slate-600">Need assistance with a booking, group trip, or cancellation?</p>
                <Button onClick={() => navigate('/contact')}>Contact Concierge</Button>
              </div>
            )}
          </>
        )}
      </main>

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${cancelTarget?.booking?.bookingReference || ''}?`}
        confirmLabel="Yes, Cancel Booking"
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleCancelBooking}
      />
    </div>
  );
};

export default UserDashboard;
