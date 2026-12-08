import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Download, Shield, Loader2 } from 'lucide-react';
import { bookingApi, extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, ErrorState } from '../../components/common/UI';

const TicketPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingApi.getDetail(bookingId)
      .then(setDetail)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleDownloadPdf = async () => {
    const blob = await bookingApi.downloadTicketPdf(bookingId);
    const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `voyager-ticket-${detail?.booking?.bookingReference || bookingId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  if (error || !detail) return <div className="min-h-screen pt-20 px-4 max-w-xl mx-auto"><ErrorState message={error} onRetry={() => navigate(-1)} /></div>;

  const { booking: b, hotels, dining, activities, transports, travelers } = detail;

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      <div className="print:hidden bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft className="w-4 h-4" /> Back</Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="w-4 h-4" /> Print</Button>
            <Button size="sm" onClick={handleDownloadPdf}><Download className="w-4 h-4" /> Download PDF</Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-8 print:pt-0 print:px-0">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 print:shadow-none print:rounded-none">
          <div className="bg-slate-900 text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-400 mb-1">Voyager Official E-Ticket</p>
              <h1 className="text-2xl font-extrabold">{b.tripPlan?.destination?.destinationName || b.trip?.destination || 'Voyager Trip'}</h1>
              <p className="text-xs text-slate-300 mt-1">{b.tripPlan?.planTitle || b.trip?.tripTitle}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-slate-400">Booking Reference</p>
              <p className="text-xl font-mono font-extrabold text-teal-400">{b.bookingReference || `VGR-${b.bookingId}`}</p>
              <Badge tone={b.bookingStatus === 'CONFIRMED' ? 'emerald' : 'amber'} className="mt-2">{b.bookingStatus}</Badge>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div><p className="text-xs text-slate-400">Primary Contact</p><p className="font-bold">{b.contactName}</p></div>
              <div><p className="text-xs text-slate-400">Email</p><p className="font-bold truncate">{b.contactEmail}</p></div>
              <div><p className="text-xs text-slate-400">Departure</p><p className="font-bold">{formatDate(b.tripPlan?.startDate)}</p></div>
              <div><p className="text-xs text-slate-400">Return</p><p className="font-bold">{formatDate(b.tripPlan?.endDate)}</p></div>
            </div>

            {travelers?.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-400 mb-2">Travelers</h3>
                <div className="flex flex-wrap gap-2">
                  {travelers.map((t) => <Badge key={t.id} tone="slate">{t.fullName} ({t.travelerType})</Badge>)}
                </div>
              </div>
            )}

            <div className="border-t border-b border-slate-100 py-5 space-y-2 text-sm">
              {hotels.map((h) => (
                <div key={h.id} className="flex justify-between"><span>Stay: {h.hotel?.hotelName} ({h.roomType})</span><span className="font-bold">{formatCurrency(h.totalPriceSnapshot)}</span></div>
              ))}
              {dining.map((d) => (
                <div key={d.id} className="flex justify-between"><span>Dining: {d.food?.restaurantName} ({d.mealPlan})</span><span className="font-bold">{formatCurrency(d.totalPriceSnapshot)}</span></div>
              ))}
              {activities.map((a) => (
                <div key={a.id} className="flex justify-between"><span>Activity: {a.activity?.activityName} ({a.timeSlot})</span><span className="font-bold">{formatCurrency(a.totalPriceSnapshot)}</span></div>
              ))}
              {transports.map((t) => (
                <div key={t.id} className="flex justify-between"><span>Transport [{t.direction}]: {t.transport?.providerName}</span><span className="font-bold">{formatCurrency(t.totalPriceSnapshot)}</span></div>
              ))}
            </div>

            <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Shield className="w-4 h-4 text-teal-600" /> Verified by Voyager Backend Ledger
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Total Amount</p>
                <p className="text-2xl font-extrabold text-slate-900">{formatCurrency(b.totalAmount)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketPage;
