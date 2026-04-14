import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ShieldCheck, MapPin, CreditCard, ChevronRight, CheckCircle2 } from 'lucide-react';

const About = () => {
  const navigate = useNavigate();

  const offerings = [
    { title: 'Curated Trips', desc: 'Expertly planned journeys that save you time and maximize your experience.', icon: <Compass className="w-6 h-6 text-blue-600" /> },
    { title: 'Smart Booking Flow', desc: 'Seamlessly add hotels, food, and activities to your base trip.', icon: <MapPin className="w-6 h-6 text-blue-600" /> },
    { title: 'Personalized Experience', desc: 'Tailor-made suggestions crafted for your exact travel preferences.', icon: <ShieldCheck className="w-6 h-6 text-blue-600" /> },
    { title: 'Easy Payment', desc: 'Secure, fast, and transparent checkout with zero hidden fees.', icon: <CreditCard className="w-6 h-6 text-blue-600" /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-24 font-outfit">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        
        {/* Hero Section */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight">About Voyager</h1>
          <p className="text-xl text-[#0A66C2] font-black uppercase tracking-widest mb-6">Your Digital Trip Concierge</p>
          
          <p className="text-gray-500 font-medium text-lg leading-relaxed max-w-3xl mx-auto">
            We believe exploring the world should be as seamless as the journey itself. Voyager is built to remove the friction from trip planning, letting you focus entirely on the experience.
          </p>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-16 shadow-xl shadow-gray-100/50 border border-gray-100 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-black text-gray-900 mb-6">Who We Are</h2>
              <p className="text-gray-500 font-medium mb-6 leading-relaxed">
                Voyager is a comprehensive trip planning system engineered to bring every aspect of your journey under one roof. We don't just sell tickets; we curate entire experiences. Our platform empowers you to effortlessly manage your itinerary end-to-end.
              </p>
              <ul className="space-y-3">
                {['End-to-End Trip Booking', 'Premium Hotel Selection', 'Food & Activities Customization', 'Centralized Dashboard Tracking', 'Secure Payment Integration'].map((item, i) => (
                  <li key={i} className="flex items-center text-gray-700 font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#0A66C2] mr-3" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 rounded-2xl overflow-hidden shadow-lg h-64 md:h-full max-h-80 w-full">
              <img src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=800" alt="Travel" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        {/* What We Offer */}
        <section className="mb-20">
          <h2 className="text-3xl font-black text-gray-900 mb-10 text-center">What We Offer</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {offerings.map((offer, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 text-center hover:shadow-xl hover:-translate-y-2 transition-all">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  {offer.icon}
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-3">{offer.title}</h3>
                <p className="text-sm text-gray-500 font-medium leading-relaxed">{offer.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-[#0A66C2] rounded-3xl p-10 md:p-16 mb-20 text-white shadow-2xl">
          <h2 className="text-3xl font-black text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
            {[
              { step: '01', title: 'Choose Trip', desc: 'Select from our highly curated list of global journeys.' },
              { step: '02', title: 'Customize', desc: 'Add specific hotels, food plans, and local activities.' },
              { step: '03', title: 'Review', desc: 'Track your entire selection inside the Dashboard planner.' },
              { step: '04', title: 'Payment', desc: 'Complete checkout securely and await your departure.' }
            ].map((s, i) => (
              <div key={i} className="relative group text-center md:text-left">
                <span className="text-6xl font-black text-white/20 block mb-4 group-hover:text-white/40 transition-colors">{s.step}</span>
                <h3 className="text-xl font-black mb-2">{s.title}</h3>
                <p className="text-blue-100/80 font-medium text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us & CTA */}
        <section className="flex flex-col items-center">
            <h2 className="text-3xl font-black text-gray-900 mb-8 text-center">Why Choose Us?</h2>
            <div className="flex flex-wrap justify-center gap-4 mb-16">
                {['Hyper-Clean UI', 'Flexible Booking', 'Real-time Tracking', '100% Secure Payments'].map((pill, i) => (
                    <span key={i} className="bg-white border border-gray-200 px-6 py-3 rounded-full text-sm font-black text-gray-700 shadow-sm uppercase tracking-widest">
                       {pill}
                    </span>
                ))}
            </div>

            <div className="text-center">
                <h3 className="text-2xl font-black text-gray-900 mb-6">Ready to see the world?</h3>
                <button 
                  onClick={() => navigate('/trips')}
                  className="bg-gray-900 hover:bg-[#0A66C2] text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl hover:shadow-blue-200 active:scale-95 flex items-center mx-auto"
                >
                  Explore Trips <ChevronRight className="w-5 h-5 ml-2" />
                </button>
            </div>
        </section>

      </div>
    </div>
  );
};

export default About;
