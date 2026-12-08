import React, { useState } from 'react';
import {
  Mail, Send, Loader2, CheckCircle2, ChevronDown, ChevronUp,
  HelpCircle, Compass, CreditCard
} from 'lucide-react';
import { publicApi, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button, Badge } from '../../components/common/UI';
import Footer from '../../components/layout/Footer';

const CATEGORIES = [
  'General Enquiry',
  'Trip Planning',
  'Booking Assistance',
  'Payment Issue',
  'Partnership',
  'Technical Support',
  'Other',
];

const FAQS = [
  {
    q: 'How do I plan a trip?',
    a: 'Open Plan a Trip from the navigation bar, pick your destination, travel dates, and group size, then customize your stay, dining, activities, and transport step by step.',
  },
  {
    q: 'Can I customize my itinerary?',
    a: 'Yes. You can adjust room types, meal preferences, activity time slots, and transport legs, and review the updated cost breakdown before booking.',
  },
  {
    q: 'Can I skip hotels or activities?',
    a: 'Yes. Hotels, dining, activities, and transport are all optional in the Trip Builder so you only pay for the services you select.',
  },
  {
    q: 'How can I manage my bookings?',
    a: 'Sign in and visit My Bookings in your User Dashboard to filter upcoming, completed, pending, or cancelled trips, view service-wise statuses, or cancel eligible bookings.',
  },
  {
    q: 'How can I download my ticket?',
    a: 'Open any booking from your User Dashboard or Booking Confirmation page and click Download E-Ticket (PDF) to save your Voyager E-Ticket.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'Voyager supports UPI, Credit & Debit Cards, Net Banking, and supported wallets through our secure checkout flow.',
  },
  {
    q: 'What happens if a transport service is unavailable?',
    a: 'Live Indian Railways search, schedules, fares, and seat availability are active. Where a booking integration is still under development, Voyager displays an in-app notice without redirecting you away.',
  },
];

const Contact = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    subject: '',
    category: 'General Enquiry',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await publicApi.submitContact({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        message: `[${form.category}] ${form.subject.trim()}\n\n${form.message.trim()}`,
      });
      setSent(true);
      setForm({ fullName: '', email: '', subject: '', category: 'General Enquiry', message: '' });
      showToast('Thank you for reaching out to Voyager. Your message has been received.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16">
      <section className="bg-slate-900 text-white py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <Badge tone="teal">Support &amp; Enquiries</Badge>
          <h1 className="text-4xl font-extrabold">We&apos;re Here to Help You Travel Better.</h1>
          <p className="text-sm sm:text-base text-slate-300">
            Have a question about planning your trip, managing a booking or exploring Voyager? Get in touch with us.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl overflow-hidden h-48 border border-slate-200 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1000"
                alt="Coastal travel destination"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">General &amp; Email Enquiries</h3>
                <p className="text-xs text-slate-600 mt-0.5">Submit your question using the form and our team will review it promptly.</p>
                <p className="text-xs font-semibold text-teal-700 mt-1">support@voyager.travel</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Trip Planning &amp; Booking Assistance</h3>
                <p className="text-xs text-slate-600 mt-0.5">Questions about customizing itineraries, group trips, or downloading your PDF E-Ticket.</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Payments &amp; Partnerships</h3>
                <p className="text-xs text-slate-600 mt-0.5">Include your Voyager booking reference for faster assistance with payment or cancellation queries.</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            {sent ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-emerald-950">Message Received</h3>
                <p className="text-sm text-emerald-800">Thank you for reaching out to Voyager. Your message has been received.</p>
                <Button variant="outline" onClick={() => setSent(false)}>Send Another Enquiry</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900">Send Us a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Enquiry Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>

                <Button type="submit" size="lg" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit Enquiry
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-teal-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left font-bold text-sm text-slate-900 py-1"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-teal-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openFaq === idx && (
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
