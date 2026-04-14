import React from 'react';
import { Shield, Lock, Database, FileText } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 font-outfit">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        
        {/* Header */}
        <div className="text-center mb-16 border-b border-gray-200 pb-12">
          <div className="w-16 h-16 bg-blue-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-[#0A66C2]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">Privacy Policy</h1>
          <p className="text-gray-500 font-medium max-w-xl mx-auto">
            Your privacy is our primitive priority. We transparently handle your data to ensure Voyager delivers a premium, secure trip planning experience.
          </p>
        </div>

        {/* Content Body */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-14 shadow-sm border border-gray-100">
          
          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-4 flex items-center">
              <Database className="w-5 h-5 text-[#0A66C2] mr-3" /> Data We Collect
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed mb-4">
              To provide you with seamless booking and personalized recommendations, we collect essential information, including:
            </p>
            <ul className="list-disc list-inside text-gray-600 font-medium space-y-2 ml-4">
              <li>Profile Information (Name, Email Address)</li>
              <li>Booking Details (Destinations, Travel Dates, Companions)</li>
              <li>Encrypted Payment Information (Handled securely via enterprise gateways)</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-4 flex items-center">
              <FileText className="w-5 h-5 text-[#0A66C2] mr-3" /> How Data Is Used
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed mb-4">
              We exclusively use your data to power your travel ecosystem on Voyager:
            </p>
            <ul className="list-decimal list-inside text-gray-600 font-medium space-y-2 ml-4">
              <li>To instantly process and confirm your trip itineraries, hotel rooms, and food packages.</li>
              <li>To improve your platform experience via smart recommendations.</li>
              <li>To deliver critical communications and updates regarding your journey.</li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-black text-gray-900 mb-4 flex items-center">
              <Lock className="w-5 h-5 text-[#0A66C2] mr-3" /> Data Protection & Security
            </h2>
            <p className="text-gray-600 font-medium leading-relaxed">
              Voyager operates on a robust, highly secure Spring Boot architecture. All personal data is strictly encrypted in transit and at rest. <strong className="text-gray-900">We do not sell, rent, or trade your personal data to any third parties under any circumstances.</strong> Access to your data is restricted to necessary infrastructure operations.
            </p>
          </section>

          <section className="mb-12 border-l-4 border-[#0A66C2] pl-6 bg-blue-50/50 p-6 rounded-r-2xl">
            <h2 className="text-xl font-black text-gray-900 mb-3">Your Digital Rights</h2>
            <p className="text-gray-700 font-medium leading-relaxed">
              You maintain absolute ownership over your profile. At any time, you can access your dashboard to update preference models, view historical activity, or securely delete your Voyager account entirely. 
            </p>
          </section>
        </div>

        {/* Footer Note */}
        <div className="mt-12 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">
           Last Updated: April 2026
        </div>

      </div>
    </div>
  );
};

export default Privacy;
