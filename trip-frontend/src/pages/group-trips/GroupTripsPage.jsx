import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Users, Plus, Share2, ArrowRight, Loader2 } from 'lucide-react';
import { catalogueApi, groupTripApi, extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, EmptyState } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const GroupTripsPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteCode = searchParams.get('invite');

  const [destinations, setDestinations] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [invitePreview, setInvitePreview] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    groupName: '',
    tripCategory: 'COLLEGE',
    destinationId: '',
    organizationName: '',
    coordinatorName: '',
    coordinatorPhone: '',
    startDate: '',
    endDate: '',
    expectedParticipants: 30,
    budgetPerParticipant: 8000,
    specialNotes: '',
  });

  const [participantName, setParticipantName] = useState('');
  const [participantRole, setParticipantRole] = useState('MEMBER');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const dests = await catalogueApi.getDestinations();
      setDestinations(Array.isArray(dests) ? dests : []);
      if (inviteCode) {
        const inv = await groupTripApi.getByInvite(inviteCode);
        setInvitePreview(inv);
      }
      if (isAuthenticated) {
        const mine = await groupTripApi.getMine();
        setMyGroups(Array.isArray(mine) ? mine : []);
      }
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [inviteCode, isAuthenticated, showToast]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/group-trips' } });
      return;
    }
    setCreating(true);
    try {
      const created = await groupTripApi.create({
        ...form,
        destinationId: form.destinationId ? parseInt(form.destinationId, 10) : null,
      });
      showToast(`Group trip "${created.groupName}" created!`, 'success');
      setForm((f) => ({ ...f, groupName: '', organizationName: '', specialNotes: '' }));
      await load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  const openDetail = async (id) => {
    try {
      const data = await groupTripApi.getById(id);
      setSelectedGroup(data);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleAddParticipant = async (e) => {
    e.preventDefault();
    if (!selectedGroup) return;
    try {
      await groupTripApi.addParticipant(selectedGroup.groupTrip.groupTripId, {
        participantName,
        role: participantRole,
      });
      setParticipantName('');
      showToast('Participant added.', 'success');
      await openDetail(selectedGroup.groupTrip.groupTripId);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16">
      <div className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Badge tone="teal" className="mb-3">Group Trip Management</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2">Organize Group Trips Together</h1>
          <p className="text-slate-300 text-sm max-w-2xl">
            Built for school excursions, college tours, corporate offsites, family reunions, friends getaways, and senior citizen groups.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {invitePreview && (
          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Badge tone="teal" className="mb-1">Group Invitation · {invitePreview.inviteCode}</Badge>
              <h2 className="text-xl font-extrabold text-slate-900">{invitePreview.groupName}</h2>
              <p className="text-xs text-slate-600">
                {invitePreview.tripCategory} · {invitePreview.destination?.destinationName || 'Custom'} · {formatDate(invitePreview.startDate)} → {formatDate(invitePreview.endDate)}
              </p>
            </div>
            <Button onClick={() => navigate(`/plan-trip?category=${invitePreview.tripCategory}&destinationId=${invitePreview.destination?.destinationId || ''}`)}>
              Plan Itinerary <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Create Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-teal-600" /> Create a Group Trip
            </h2>
            <form onSubmit={handleCreate} className="space-y-3.5 text-sm">
              <input type="text" required placeholder="Group Name (e.g. CSE Final Year Goa Tour)" value={form.groupName}
                onChange={(e) => setForm({ ...form, groupName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />

              <div className="grid grid-cols-2 gap-3">
                <select value={form.tripCategory} onChange={(e) => setForm({ ...form, tripCategory: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold">
                  <option value="SCHOOL">School Trip</option>
                  <option value="COLLEGE">College Trip</option>
                  <option value="CORPORATE">Corporate Outing</option>
                  <option value="FAMILY">Family Group</option>
                  <option value="FRIENDS">Friends Group</option>
                  <option value="SENIOR">Parent / Senior Group</option>
                </select>
                <select value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-semibold">
                  <option value="">Select Destination</option>
                  {destinations.map((d) => <option key={d.destinationId} value={d.destinationId}>{d.destinationName}</option>)}
                </select>
              </div>

              <input type="text" placeholder="School / College / Company Name" value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />

              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Coordinator / Faculty Name" value={form.coordinatorName}
                  onChange={(e) => setForm({ ...form, coordinatorName: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />
                <input type="text" placeholder="Coordinator Phone" value={form.coordinatorPhone}
                  onChange={(e) => setForm({ ...form, coordinatorPhone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />
                <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500">Participants</label>
                  <input type="number" min={2} value={form.expectedParticipants}
                    onChange={(e) => setForm({ ...form, expectedParticipants: parseInt(e.target.value || '2', 10) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500">Budget / Person (₹)</label>
                  <input type="number" min={0} value={form.budgetPerParticipant}
                    onChange={(e) => setForm({ ...form, budgetPerParticipant: parseInt(e.target.value || '0', 10) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200" />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? 'Creating...' : 'Create Group Trip'}
              </Button>
            </form>
          </div>

          {/* Group List & Details */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-lg font-extrabold text-slate-900">Your Organized Group Trips</h2>
            {loading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-7 h-7 animate-spin text-teal-600" /></div>
            ) : !isAuthenticated ? (
              <EmptyState icon={Users} title="Sign in to manage group trips" action={<Button onClick={() => navigate('/login')}>Sign In</Button>} />
            ) : myGroups.length === 0 ? (
              <EmptyState icon={Users} title="No group trips yet" description="Create your first group trip using the form." />
            ) : (
              <div className="space-y-4">
                {myGroups.map((g) => (
                  <div key={g.groupTripId} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge tone="teal">{g.tripCategory}</Badge>
                        <span className="font-mono text-xs text-slate-500">{g.inviteCode}</span>
                      </div>
                      <h3 className="font-bold text-slate-900">{g.groupName}</h3>
                      <p className="text-xs text-slate-500">{g.organizationName || 'Group'} · {g.expectedParticipants} participants · {formatCurrency(g.budgetPerParticipant)}/person</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => {
                        navigator.clipboard?.writeText(`${window.location.origin}/group-trips?invite=${g.inviteCode}`);
                        showToast('Invite link copied!', 'success');
                      }}>
                        <Share2 className="w-3.5 h-3.5" /> Share
                      </Button>
                      <Button size="sm" onClick={() => openDetail(g.groupTripId)}>Manage</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedGroup && (
              <div className="bg-white rounded-2xl border border-teal-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">{selectedGroup.groupTrip.groupName} — Participants</h3>
                  <Button size="sm" variant="coral" onClick={() => navigate(`/plan-trip?category=${selectedGroup.groupTrip.tripCategory}&destinationId=${selectedGroup.groupTrip.destination?.destinationId || ''}&adults=${selectedGroup.groupTrip.expectedParticipants || 10}`)}>
                    Customize Itinerary
                  </Button>
                </div>

                <form onSubmit={handleAddParticipant} className="flex flex-wrap gap-2">
                  <input type="text" required placeholder="Participant Name" value={participantName} onChange={(e) => setParticipantName(e.target.value)}
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
                  <select value={participantRole} onChange={(e) => setParticipantRole(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                    <option value="MEMBER">Member</option><option value="STUDENT">Student</option><option value="FACULTY">Faculty</option><option value="COORDINATOR">Coordinator</option>
                  </select>
                  <Button type="submit" size="sm">Add</Button>
                </form>

                <div className="divide-y divide-slate-100">
                  {selectedGroup.participants.map((p) => (
                    <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800">{p.participantName} <span className="text-xs text-slate-400">({p.role})</span></span>
                      {p.paymentStatus && <Badge tone={p.paymentStatus === 'PAID' ? 'emerald' : 'amber'}>{p.paymentStatus}</Badge>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default GroupTripsPage;
