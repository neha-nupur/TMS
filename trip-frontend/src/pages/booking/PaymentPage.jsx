import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CreditCard, Smartphone, Landmark, Wallet, ShieldCheck, Lock,
  Loader2, ArrowLeft, AlertCircle
} from 'lucide-react';
import { bookingApi, paymentApi, extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, ErrorState } from '../../components/common/UI';

const METHODS = [
  { id: 'UPI', label: 'UPI (VPA / Apps)', icon: Smartphone, desc: 'Pay via Google Pay, PhonePe, Paytm, or BHIM. No UPI PIN stored on Voyager.' },
  { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay via tokenized gateway checkout.' },
  { id: 'NET_BANKING', label: 'Net Banking', icon: Landmark, desc: 'All major Indian banks supported.' },
  { id: 'WALLET', label: 'Wallets', icon: Wallet, desc: 'Supported digital wallets via gateway.' },
];

const loadRazorpayScript = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [detail, setDetail] = useState(null);
  const [gwConfig, setGwConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [method, setMethod] = useState('UPI');
  const [upiVpa, setUpiVpa] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    Promise.all([
      bookingApi.getDetail(bookingId),
      paymentApi.getGatewayConfig().catch(() => ({ mode: 'TEST_MODE', testMode: true, razorpayEnabled: false })),
    ])
      .then(([d, cfg]) => {
        setDetail(d);
        setGwConfig(cfg);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handlePay = async (outcomeOverride = 'SUCCESS') => {
    if (!detail) return;
    setProcessing(true);
    try {
      const order = await paymentApi.createOrder({
        bookingId: detail.booking.bookingId,
        paymentMethod: method,
      });

      if (!gwConfig?.razorpayEnabled || !order.razorpayKeyId) {
        showToast('Online payment checkout is temporarily unavailable. Your booking is saved as pending.', 'info');
        setProcessing(false);
        return;
      }

      if (gwConfig?.razorpayEnabled && order.razorpayKeyId && outcomeOverride === 'SUCCESS') {
        const ok = await loadRazorpayScript();
        if (!ok) {
          showToast('Could not load Razorpay Checkout script.', 'error');
          setProcessing(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: order.razorpayKeyId,
          amount: Math.round(Number(order.amount) * 100),
          currency: order.currency || 'INR',
          name: 'Voyager Travel',
          description: `Booking ${order.bookingReference}`,
          order_id: order.gatewayOrderId,
          prefill: {
            name: detail.booking.contactName,
            email: detail.booking.contactEmail,
            contact: detail.booking.contactPhone,
          },
          handler: async (resp) => {
            try {
              await paymentApi.verify({
                orderId: order.orderId,
                outcome: 'SUCCESS',
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
              });
              showToast('Payment verified and booking confirmed!', 'success');
              navigate(`/booking/success/${bookingId}`);
            } catch (err) {
              showToast(extractErrorMessage(err), 'error');
            } finally {
              setProcessing(false);
            }
          },
          modal: {
            ondismiss: async () => {
              await paymentApi.verify({ orderId: order.orderId, outcome: 'CANCELLED', failureReason: 'Checkout closed' }).catch(() => {});
              setProcessing(false);
              showToast('Payment cancelled.', 'info');
            },
          },
        });
        rzp.open();
        return;
      }
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="min-h-screen pt-28 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  if (error || !detail) return <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto"><ErrorState message={error} onRetry={() => navigate('/dashboard')} /></div>;

  const { booking: b, hotels, dining, activities, transports, travelers } = detail;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <Badge tone="emerald">
            <Lock className="w-3 h-3 mr-1 inline" /> Secure Checkout
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Payment Methods */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Complete Your Payment</h1>
              <p className="text-sm text-slate-500 mt-1">
                All amounts are calculated and verified on the Voyager server before order creation.
              </p>
            </div>

            <div className="space-y-3">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3 ${
                      active ? 'border-teal-600 bg-teal-50/40 ring-2 ring-teal-500/20' : 'border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{m.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {method === 'UPI' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold uppercase text-slate-600">UPI ID / VPA (Optional for Intent)</label>
                <input
                  type="text"
                  value={upiVpa}
                  onChange={(e) => setUpiVpa(e.target.value)}
                  placeholder="yourname@okaxis / @ybl / @paytm"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
                />
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-teal-600" /> You will approve the request in your UPI app. Voyager never asks for your UPI PIN.
                </p>
              </div>
            )}

            {method === 'CARD' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs font-bold text-slate-700">Hosted Tokenized Card Checkout</p>
                <p className="text-xs text-slate-600">
                  For PCI-DSS security, card numbers and CVVs are entered only inside Razorpay&apos;s encrypted checkout modal — never transmitted to or stored by Voyager.
                </p>
              </div>
            )}

            {!gwConfig?.razorpayEnabled && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>Online payment gateway is currently unavailable for instant card/UPI capture. Your booking is safely saved and can be managed from My Bookings.</span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" variant="coral" className="flex-1" onClick={() => handlePay('SUCCESS')} disabled={processing}>
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                Pay Securely · {formatCurrency(b.totalAmount)}
              </Button>
            </div>
          </div>

          {/* Right: Booking Summary */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-xs font-bold uppercase text-teal-600">Booking Summary</p>
              <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                {b.tripPlan?.planTitle || b.tripPlan?.destination?.destinationName || 'Voyager Trip'}
              </h2>
              <p className="text-xs text-slate-500">
                Ref: <span className="font-mono font-bold">{b.bookingReference}</span> · {travelers?.length || 1} Traveler(s)
              </p>
              {b.tripPlan && (
                <p className="text-xs text-slate-500 mt-0.5">{formatDate(b.tripPlan.startDate)} → {formatDate(b.tripPlan.endDate)}</p>
              )}
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              {hotels?.map((h) => <div key={h.id} className="flex justify-between"><span>Hotel: {h.hotel?.hotelName}</span><span className="font-bold">{formatCurrency(h.totalPriceSnapshot)}</span></div>)}
              {dining?.map((d) => <div key={d.id} className="flex justify-between"><span>Dining: {d.food?.restaurantName}</span><span className="font-bold">{formatCurrency(d.totalPriceSnapshot)}</span></div>)}
              {activities?.map((a) => <div key={a.id} className="flex justify-between"><span>Activity: {a.activity?.activityName}</span><span className="font-bold">{formatCurrency(a.totalPriceSnapshot)}</span></div>)}
              {transports?.map((t) => <div key={t.id} className="flex justify-between"><span>Transport: {t.transport?.providerName}</span><span className="font-bold">{formatCurrency(t.totalPriceSnapshot)}</span></div>)}
            </div>

            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600"><span>Taxes &amp; GST</span><span>{formatCurrency(b.taxAmount)}</span></div>
              {Number(b.discountAmount || 0) > 0 && (
                <div className="flex justify-between text-emerald-600"><span>Discounts</span><span>-{formatCurrency(b.discountAmount)}</span></div>
              )}
              <div className="flex justify-between font-extrabold text-lg text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Payable</span>
                <span>{formatCurrency(b.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
