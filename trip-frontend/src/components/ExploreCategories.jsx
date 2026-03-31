import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CategoryCard from './CategoryCard';

const CATEGORIES = [
  {
    title: 'College Trips',
    slug: 'college',
    description: 'Legendary group adventures designed for the ultimate student break.',
    trips: '25+ trips available',
    price: '₹1,499',
    img: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=800&auto=format&fit=crop',
    icon: '🎓',
    badge: 'Popular',
    badgeColor: 'yellow',
  },
  {
    title: 'School Trips',
    slug: 'school',
    description: 'Educational journeys that blend learning with unforgettable exploration.',
    trips: '15+ trips available',
    price: '₹999',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=800&auto=format&fit=crop',
    icon: '📚',
    badge: null,
    badgeColor: null,
  },
  {
    title: 'Trekking Trips',
    slug: 'trekking',
    description: 'Conquer the peaks and find your soul in the heart of the Himalayas.',
    trips: '18+ trips available',
    price: '₹2,499',
    img: 'https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=800&auto=format&fit=crop',
    icon: '🏔️',
    badge: 'Trending',
    badgeColor: 'red',
  },
  {
    title: 'Family Trips',
    slug: 'family',
    description: 'Creating timeless memories with multi-generational curated journeys.',
    trips: '32+ trips available',
    price: '₹3,999',
    img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=800&auto=format&fit=crop',
    icon: '👨‍👩‍👧‍👦',
    badge: 'Popular',
    badgeColor: 'blue',
  },
  {
    title: 'Friends Trips',
    slug: 'friends',
    description: 'Epic group escapes for your tribe — parties, beaches, and night skies.',
    trips: '20+ trips available',
    price: '₹1,999',
    img: 'https://images.unsplash.com/photo-1525183995014-bd94c0750cd5?q=80&w=800&auto=format&fit=crop',
    icon: '🤝',
    badge: 'Trending',
    badgeColor: 'green',
  },
  {
    title: 'Seasonal Trips',
    slug: 'seasonal',
    description: 'Curated destinations matched to the best time of year for travel.',
    trips: '40+ trips available',
    price: '₹2,999',
    img: 'https://images.unsplash.com/photo-1433838552652-f9a46b332c40?q=80&w=800&auto=format&fit=crop',
    icon: '🌸',
    badge: null,
    badgeColor: null,
  },
];

const ExploreCategories = () => {
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  // Scroll-triggered fade-in animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  };

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className={`py-20 px-6 md:px-12 w-full max-w-[1400px] mx-auto transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
    >
      {/* Header */}
      <div className="flex justify-between items-end mb-10">
        <div>
          <p className="text-yellow-600 text-[10px] font-bold tracking-[0.2em] uppercase mb-3">Curated Collections</p>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">Explore Categories</h2>
        </div>
        <div className="flex items-center gap-3">
          {/* View All */}
          <button
            onClick={() => navigate('/trips')}
            className="hidden md:flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-[#0A66C2] transition-colors border border-gray-100 hover:border-blue-200 px-5 py-2.5 rounded-xl shadow-sm bg-white"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> View All
          </button>
          {/* Scroll arrows */}
          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${canScrollLeft ? 'border-gray-300 text-gray-700 hover:bg-gray-100' : 'border-gray-100 text-gray-300 cursor-default'}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${canScrollRight ? 'border-gray-300 text-gray-700 hover:bg-gray-100' : 'border-gray-100 text-gray-300 cursor-default'}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal scroll container */}
      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="flex gap-5 overflow-x-auto pb-4 scroll-smooth scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {CATEGORIES.map((cat) => (
          <CategoryCard key={cat.slug} category={cat} />
        ))}
      </div>
    </section>
  );
};

export default ExploreCategories;
