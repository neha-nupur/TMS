import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { publicApi, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const Contact = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ fullName: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await publicApi.submitContact(form);
      setSent(true);
      setForm({ fullName: '', email: '', message: '' });
      showToast('Your message has been delivered to our team.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-20">
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-2">Support &amp; Concierge</p>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Contact Voyager</h1>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">Questions about custom itineraries, group bookings, or existing reservations? Reach out below.</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 bg-slate-900 text-white rounded-2xl p-8 space-y-6">
            <h2 className="text-xl font-bold">Get in Touch</h2>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div><p className="text-xs text-slate-400">Email</p><p className="text-sm font-semibold">support@voyager.com</p></div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div><p className="text-xs text-slate-400">Phone</p><p className="text-sm font-semibold">+91 98765 43210</p></div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div><p className="text-xs text-slate-400">Office</p><p className="text-sm font-semibold">Voyager HQ, Bangalore, India</p></div>
            </div>
          </div>

          <div className="md:col-span-7">
            {sent ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-emerald-950">Message Delivered</h3>
                <p className="text-sm text-emerald-700">Our concierge team will respond shortly.</p>
                <Button variant="outline" size="sm" onClick={() => setSent(false)}>Send Another</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Full Name</label>
                  <input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Address</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Message</label>
                  <textarea rows={4} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-teal-500 resize-none" />
                </div>
                <Button type="submit" disabled={loading} className="w-full" size="lg">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : <>Send Message <Send className="w-4 h-4" /></>}
                </Button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
