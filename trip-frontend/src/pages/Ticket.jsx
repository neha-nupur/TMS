import React, { useRef } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
    ArrowLeft, Printer, Download, Share2, MapPin, Calendar,
    CheckCircle2, IndianRupee, User, Phone, Mail, Clock,
    BedDouble, UtensilsCrossed, Car, Flag, Shield
} from 'lucide-react';

const Ticket = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { bookingId } = useParams();
    const ticketRef = useRef(null);

    const trip = location.state?.trip || JSON.parse(localStorage.getItem('selectedTrip') || '{}');
    const amount = location.state?.amount || 0;
    const user = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
    const formattedId = `VGR-${String(bookingId || '0000').padStart(4, '0')}`;
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    const handlePrint = () => window.print();

    return (
        <div className="min-h-screen bg-gray-100 font-outfit">
            {/* Controls — hidden on print */}
            <div className="print:hidden bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-[10px] font-black text-gray-400 hover:text-[#0A66C2] uppercase tracking-widest transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                        >
                            <Printer className="w-3.5 h-3.5" /> Print Ticket
                        </button>
                        <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 bg-[#0A66C2] hover:bg-[#004182] text-white px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-blue-100"
                        >
                            <Download className="w-3.5 h-3.5" /> Download PDF
                        </button>
                        <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">
                            <Share2 className="w-3.5 h-3.5" /> Share
                        </button>
                    </div>
                </div>
            </div>

            {/* Ticket Document */}
            <div className="max-w-4xl mx-auto px-6 py-10 print:px-0 print:py-0" ref={ticketRef}>

                {/* ── MAIN TICKET CARD ── */}
                <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-xl print:rounded-none print:shadow-none">

                    {/* Header Band */}
                    <div className="bg-gradient-to-r from-[#0A66C2] to-[#003d82] px-10 py-8 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-[6rem] -translate-y-20 translate-x-20" />
                        <div className="relative z-10 flex items-start justify-between">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.35em] opacity-50 mb-2">Voyager Digital Concierge</p>
                                <h1 className="text-3xl font-black tracking-tight mb-1">Voyager E-Ticket</h1>
                                <p className="text-blue-200 text-sm font-medium">Official Travel Confirmation Document</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] opacity-50 uppercase tracking-widest mb-1">Booking Reference</p>
                                <p className="text-2xl font-black font-mono tracking-wider">{formattedId}</p>
                                <div className="flex items-center gap-1.5 mt-2 justify-end">
                                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                    <p className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Confirmed</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Destination Banner */}
                    {trip?.image && (
                        <div className="relative h-48 overflow-hidden">
                            <img
                                src={trip.image}
                                alt={trip.tripTitle}
                                className="w-full h-full object-cover"
                                onError={e => e.target.src = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=800'}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/30 to-transparent" />
                            <div className="absolute bottom-6 left-8 text-white">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">Destination</p>
                                <h2 className="text-2xl font-black">{trip.destination || 'TBA'}</h2>
                            </div>
                        </div>
                    )}

                    {/* Passenger & Trip Info */}
                    <div className="p-10">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                            <div>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                                    <User className="w-3 h-3" /> Passenger
                                </p>
                                <p className="text-sm font-black text-gray-900">{user.fullName || 'Traveller'}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                                    <Mail className="w-3 h-3" /> Email
                                </p>
                                <p className="text-sm font-bold text-gray-700 truncate">{user.email || '—'}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                                    <Calendar className="w-3 h-3" /> Travel Date
                                </p>
                                <p className="text-sm font-black text-gray-900">{trip?.startDate || today}</p>
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                                    <Clock className="w-3 h-3" /> Return Date
                                </p>
                                <p className="text-sm font-black text-gray-900">{trip?.endDate || '—'}</p>
                            </div>
                        </div>

                        {/* Trip Details */}
                        <div className="bg-gray-50 rounded-3xl p-8 mb-10 border border-gray-100">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                <Flag className="w-3.5 h-3.5" /> Trip Package
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                {[
                                    { label: 'Trip Name', value: trip?.tripTitle || 'Curated Journey' },
                                    { label: 'Destination', value: trip?.destination || 'TBA' },
                                    { label: 'Trip Type', value: trip?.tripType || 'Premium' },
                                    { label: 'Season', value: trip?.season || 'Flexible' },
                                    { label: 'Pace Level', value: trip?.paceLevel || 'Moderate' },
                                    { label: 'Max Capacity', value: trip?.maxCapacity ? `${trip.maxCapacity} guests` : 'Flexible' },
                                ].map((item, i) => (
                                    <div key={i}>
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.label}</p>
                                        <p className="text-sm font-bold text-gray-900">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Ticket tear line */}
                        <div className="flex items-center gap-4 my-8">
                            <div className="flex-1 border-t-2 border-dashed border-gray-200" />
                            <div className="flex gap-2">
                                <div className="w-3 h-3 rounded-full border-2 border-gray-200" />
                                <div className="w-3 h-3 rounded-full border-2 border-gray-200" />
                                <div className="w-3 h-3 rounded-full border-2 border-gray-200" />
                            </div>
                            <div className="flex-1 border-t-2 border-dashed border-gray-200" />
                        </div>

                        {/* Bottom Section: QR + Total */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            {/* QR Code */}
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-32 h-32 border-2 border-gray-200 rounded-2xl p-3 grid grid-cols-6 grid-rows-6 gap-0.5">
                                    {[...Array(36)].map((_, i) => {
                                        const pattern = [0,1,2,3,4,6,11,12,13,18,20,24,30,31,32,33,35,7,14,15,16,22,28,29];
                                        return <div key={i} className={`rounded-[1px] ${pattern.includes(i) ? 'bg-gray-900' : 'bg-transparent'}`} />;
                                    })}
                                </div>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest text-center">Scan at Check-in</p>
                            </div>

                            {/* Cost Summary */}
                            <div className="flex-1 max-w-sm">
                                <div className="space-y-3 mb-6">
                                    {[
                                        { label: 'Base Package', value: trip?.price || 0, color: 'text-gray-900' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex justify-between items-center text-sm font-bold pb-3 border-b border-gray-100">
                                            <span className="text-gray-600 flex items-center gap-2"><Flag className="w-3.5 h-3.5 text-gray-300" />{item.label}</span>
                                            <span className={item.color}>₹{parseFloat(item.value).toLocaleString('en-IN')}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="bg-[#0A66C2] rounded-2xl px-6 py-4 flex items-center justify-between text-white">
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-0.5">Total Paid</p>
                                        <p className="text-2xl font-black flex items-center">
                                            <IndianRupee className="w-5 h-5 mr-1" />
                                            {amount ? parseFloat(amount).toLocaleString('en-IN') : (parseFloat(trip?.price || 0)).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                    <CheckCircle2 className="w-10 h-10 text-white/30" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="bg-gray-50 border-t border-gray-100 px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3 text-gray-500">
                            <Shield className="w-4 h-4 text-[#0A66C2]" />
                            <p className="text-xs font-semibold">This is an official Voyager booking confirmation. Keep this document for your records.</p>
                        </div>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Issued: {today}</p>
                    </div>
                </div>

                {/* Print styles note */}
                <p className="text-center text-xs text-gray-400 mt-6 print:hidden">
                    Use Ctrl+P or the Print Ticket button to save as PDF.
                </p>
            </div>

            <style>{`
                @media print {
                    body { background: white; }
                    .print\\:hidden { display: none !important; }
                    .print\\:rounded-none { border-radius: 0 !important; }
                    .print\\:shadow-none { box-shadow: none !important; }
                    .print\\:px-0 { padding-left: 0 !important; padding-right: 0 !important; }
                    .print\\:py-0 { padding-top: 0 !important; padding-bottom: 0 !important; }
                }
            `}</style>
        </div>
    );
};

export default Ticket;
