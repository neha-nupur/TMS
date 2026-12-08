import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass, MapPin, Building2, Utensils, Sparkles, Train, Users, CalendarCheck,
  Target, Eye, ArrowRight, CheckCircle2
} from 'lucide-react';
import { Button, Badge } from '../components/common/UI';
import Footer from '../components/layout/Footer';

const OFFERINGS = [
  { title: 'Destination Discovery', desc: 'Explore curated Indian destinations with seasonal guidance, cultural highlights, and local travel tips.', icon: Compass, status: 'Live' },
  { title: 'Personalized Trip Planning', desc: 'Build custom multi-day itineraries step by step at your own pace.', icon: MapPin, status: 'Live' },
  { title: 'Hotel & Stay Exploration', desc: 'Browse, filter, and compare stays side by side before adding them to your plan.', icon: Building2, status: 'Live' },
  { title: 'Dining & Food Discovery', desc: 'Discover regional cuisines and dining spots matched to your destination.', icon: Utensils, status: 'Live' },
  { title: 'Activities & Experiences', desc: 'Add sightseeing, heritage walks, and outdoor adventures to your trip.', icon: Sparkles, status: 'Live' },
  { title: 'Travel Transport Options', desc: 'Live Indian Railways search, schedules, fares & availability; Flight, Bus & Cab booking in development.', icon: Train, status: 'Live Search' },
  { title: 'Group Trip Planning', desc: 'Coordinate shared itineraries with invite codes for friends, families, and teams.', icon: Users, status: 'Live' },
  { title: 'Booking & Itinerary Management', desc: 'Track bookings, view service statuses, and download PDF E-Tickets from your dashboard.', icon: CalendarCheck, status: 'Live' },
];

const WHY_VOYAGER = [
  { title: 'Organized Trip Planning', desc: 'Keep stays, dining, activities, and transport structured in one place.' },
  { title: 'Flexible Travel Choices', desc: 'Select only the services you need and skip what you prefer to arrange yourself.' },
  { title: 'Transparent Trip Costing', desc: 'See clear item-by-item cost breakdowns and taxes before booking.' },
  { title: 'Personalized Itineraries', desc: 'Tailor trips for solo travel, couples, families, friends, or group excursions.' },
  { title: 'Convenient Trip Management', desc: 'Access saved drafts, bookings, notifications, and E-Tickets anytime.' },
  { title: 'A Connected Travel Experience', desc: 'Move smoothly from destination discovery to itinerary review and management.' },
];

const JOURNEY_STEPS = ['Discover', 'Plan', 'Customize', 'Review', 'Book', 'Manage'];

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-16">
      {/* Hero */}
      <section className="relative bg-slate-900 text-white py-20 px-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600"
          alt="Scenic mountain lake"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative max-w-5xl mx-auto text-center space-y-5">
          <Badge tone="teal">About Voyager</Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Travel Beyond Destinations. Experience Every Journey.
          </h1>
          <p className="text-base sm:text-lg text-slate-200 max-w-3xl mx-auto leading-relaxed">
            Voyager brings trip discovery, planning and travel management together in one place, helping travelers turn their travel ideas into thoughtfully planned journeys.
          </p>
          <div className="pt-2">
            <Button size="lg" variant="coral" onClick={() => navigate('/plan-trip')}>
              Start Planning Your Trip <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16 w-full">
        {/* Who We Are + Mission & Vision */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Who We Are</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Built for Thoughtful Travelers</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Voyager is a travel planning and management platform designed to help travelers discover destinations, organize multi-day itineraries, compare stays and travel options, and manage trip details in one place.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                  <Target className="w-4 h-4" /> Our Mission
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  To make travel planning more accessible, organized and enjoyable by bringing essential travel services and trip management tools together.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="flex items-center gap-2 text-teal-700 font-bold text-sm">
                  <Eye className="w-4 h-4" /> Our Vision
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  To build a connected travel experience where discovering places, planning journeys and managing travel arrangements feels simple and seamless.
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 rounded-3xl overflow-hidden shadow-lg h-80 lg:h-96 border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=1200"
              alt="Travelers overlooking scenic valley"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* What Voyager Offers */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Platform Capabilities</p>
            <h2 className="text-3xl font-extrabold text-slate-900">What Voyager Offers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFERINGS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge tone="teal">{item.status}</Badge>
                  </div>
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed flex-1">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Choose Voyager */}
        <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-400 mb-1">Why Choose Voyager?</p>
            <h2 className="text-3xl font-extrabold">Designed Around Your Journey</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_VOYAGER.map((w) => (
              <div key={w.title} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center gap-2 font-bold text-teal-400 text-sm">
                  <CheckCircle2 className="w-4 h-4" /> {w.title}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Approach Timeline */}
        <section className="space-y-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 mb-1">Our Approach</p>
            <h2 className="text-3xl font-extrabold text-slate-900">From Idea to Itinerary</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {JOURNEY_STEPS.map((st, idx) => (
              <div key={st} className="bg-white rounded-2xl border border-slate-200 p-5 text-center shadow-sm">
                <span className="w-8 h-8 rounded-full bg-teal-600 text-white text-xs font-extrabold inline-flex items-center justify-center mb-2">
                  {idx + 1}
                </span>
                <p className="font-bold text-slate-900 text-sm">{st}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5 shadow-sm">
          <h2 className="text-3xl font-extrabold text-slate-900">Your Next Journey Starts with Voyager.</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" variant="outline" onClick={() => navigate('/destinations')}>Explore Destinations</Button>
            <Button size="lg" variant="coral" onClick={() => navigate('/plan-trip')}>Plan Your Trip <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
