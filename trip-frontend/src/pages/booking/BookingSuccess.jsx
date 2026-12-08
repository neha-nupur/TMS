import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Ticket, LayoutDashboard, Loader2, Download, Home } from 'lucide-react';
import { bookingApi, extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Button, Badge, ErrorState } from '../../components/common/UI';

const BookingSuccess = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    bookingApi.getDetail(bookingId)
      .then(setDetail)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handleDownloadPdf = async () => {
    if (!detail) return;
    setDownloading(true);
    try {
      const blob = await bookingApi.downloadTicketPdf(bookingId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `voyager-ticket-${detail.booking.bookingReference || bookingId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen pt-28 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-600" /></div>;
  }
  if (error || !detail) {
    return <div className="min-h-screen pt-28 px-4 max-w-xl mx-auto"><ErrorState message={error} onRetry={() => navigate('/dashboard')} /></div>;
  }

  const { booking: b, travelers, serviceStatuses } = detail;
  const confirmed = b.bookingStatus === 'CONFIRMED';

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${confirmed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <Badge tone={confirmed ? 'emerald' : 'amber'} className="mb-3">{b.bookingStatus} · Payment: {b.paymentStatus}</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {confirmed ? 'Booking Confirmed!' : 'Booking Recorded (Pending Payment)'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Reference: <span className="font-mono font-bold text-slate-800">{b.bookingReference}</span></p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 rounded-2xl p-4 text-sm">
          <div><p className="text-xs text-slate-400">Destination</p><p className="font-bold">{b.tripPlan?.destination?.destinationName || b.trip?.destination || '—'}</p></div>
          <div><p className="text-xs text-slate-400">Journey Dates</p><p className="font-bold">{formatDate(b.tripPlan?.startDate || b.bookingDate)}</p></div>
          <div><p className="text-xs text-slate-400">Travelers</p><p className="font-bold">{travelers?.length || 1} ({b.contactName})</p></div>
          <div><p className="text-xs text-slate-400">Total Amount</p><p className="font-extrabold text-teal-600">{formatCurrency(b.totalAmount)}</p></div>
        </div>

        {serviceStatuses && (
          <div className="border border-slate-200 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-bold uppercase text-slate-500">Service-Wise Confirmation Status</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {Object.entries(serviceStatuses).map(([k, v]) => (
                <div key={k} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="capitalize font-bold text-slate-700">{k}</span>
                  <Badge tone={v === 'CONFIRMED' ? 'emerald' : v === 'NOT_SELECTED' ? 'slate' : 'amber'}>{v}</Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button size="lg" onClick={handleDownloadPdf} disabled={downloading}>
            <Download className="w-4 h-4" /> {downloading ? 'Generating PDF...' : 'Download E-Ticket (PDF)'}
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate(`/ticket/${b.bookingId}`)}>
            <Ticket className="w-4 h-4" /> View Booking Details
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/dashboard/my-trips')}>
            <LayoutDashboard className="w-4 h-4" /> My Bookings
          </Button>
          <Button size="lg" variant="ghost" onClick={() => navigate('/')}>
            <Home className="w-4 h-4" /> Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;
