import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, CheckCircle, AlertTriangle, FileSignature } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 font-outfit">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        
        {/* Header */}
        <div className="text-center mb-16 border-b border-gray-200 pb-12">
          <div className="w-16 h-16 bg-gray-900 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">Terms & Conditions</h1>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">
            These terms define the rules governing your usage of the Voyager Trip Management System.
          </p>
        </div>

        {/* Content Body */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-sm border border-gray-100 space-y-12">
          
          <section>
            <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center">
              <FileSignature className="w-5 h-5 text-gray-400 mr-3" /> Acceptance of Terms
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed">
              By accessing and utilizing the Voyager platform to browse destinations, schedule trips, or securely checkout, you explicitly agree to comply with and be irrevocably bound by these Terms and Conditions.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center">
              <CheckCircle className="w-5 h-5 text-emerald-500 mr-3" /> Booking Rules
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed mb-4">
              All bookings made directly through our dashboard remain subject to real-time vendor availability.
            </p>
            <ul className="list-disc list-inside text-gray-600 font-medium space-y-2 ml-2">
              <li>Voyager acts as a concierge intermediary. Final confirmation is released upon successful payment ingestion.</li>
              <li>Prices for Hotels, Food, and Activities are strictly dictated by seasonal demand and are explicitly subject to change without prior notice until locked via checkout.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center">
              <CreditCardIcon className="w-5 h-5 text-blue-500 mr-3" /> Payment & Refunds
            </h2>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6">
              <p className="text-gray-600 font-medium leading-relaxed mb-3">
                <strong className="text-gray-900">100% Payment is required at checkout</strong> to confirm your comprehensive travel itinerary (Trip + Hotel + Food).
              </p>
              <p className="text-gray-600 font-medium leading-relaxed">
                If cancellations are requested, standard platform refund policies natively dictate dynamic fee retention depending on the temporal proximity to the execution date.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 text-amber-500 mr-3" /> Liability & Scope
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed">
              Voyager guarantees secure interface management and valid ticket acquisitions. However, Voyager is fundamentally not legally liable for external operational failures beyond our control—including catastrophic weather emergencies, unannounced vendor closures, state-level border rejections, or physical accidents resulting during booked Activities.
            </p>
          </section>

          <section className="pt-8 border-t border-gray-100">
            <h2 className="text-xl font-black text-gray-900 mb-4">Have Questions?</h2>
            <p className="text-gray-600 font-medium leading-relaxed mb-6">
              For any clarification regarding these binding clauses, please reach out to our legal and support team directly.
            </p>
            <Link 
              to="/contact"
              className="inline-flex bg-[#0A66C2] text-white px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-colors shadow-lg active:scale-95 border hover:border-transparent"
            >
               Contact Support
            </Link>
          </section>

        </div>

      </div>
    </div>
  );
};

// Help helper
const CreditCardIcon = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
)

export default Terms;
