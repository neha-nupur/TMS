const destinationImages = {
  goa: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=900',
  jaipur: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=900',
  manali: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=900',
  kerala: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=900',
  kashmir: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?q=80&w=900',
  udaipur: 'https://images.unsplash.com/photo-1585128792020-803d29415281?q=80&w=900',
  ladakh: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?q=80&w=900',
  rishikesh: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=900',
  darjeeling: 'https://images.unsplash.com/photo-1544634076-a90160ddf44c?q=80&w=900',
  varanasi: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=900',
  shimla: 'https://images.unsplash.com/photo-1597074866923-dc0589150358?q=80&w=900',
  ooty: 'https://images.unsplash.com/photo-1589136777351-fdc9c9cab193?q=80&w=900',
  andaman: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?q=80&w=900',
  pondicherry: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=900',
  munnar: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?q=80&w=900',
};

const fallbackImages = [
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=900',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=900',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=900',
];

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (dtStr) => {
  if (!dtStr) return '—';
  const d = new Date(dtStr);
  if (Number.isNaN(d.getTime())) return dtStr;
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
};

export const computeNights = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;
  const diff = Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000);
  return Math.max(1, Number.isFinite(diff) ? diff : 1);
};

export const getDestinationImage = (name, imageUrl, index = 0) => {
  if (imageUrl) return imageUrl;
  const text = (name || '').toLowerCase();
  for (const [key, url] of Object.entries(destinationImages)) {
    if (text.includes(key.toLowerCase())) return url;
  }
  return fallbackImages[index % fallbackImages.length];
};

export const TRIP_CATEGORIES = [
  { id: 'SOLO', label: 'Solo Trip', group: 'Personal', desc: 'Independent discovery at your own pace.' },
  { id: 'COUPLE', label: 'Couple Trip', group: 'Personal', desc: 'Curated escapes for two.' },
  { id: 'HONEYMOON', label: 'Honeymoon', group: 'Personal', desc: 'Romantic stays and private experiences.' },
  { id: 'FAMILY', label: 'Family Vacation', group: 'Personal', desc: 'Multi-generational comfort and fun.' },
  { id: 'FRIENDS', label: 'Friends Trip', group: 'Personal', desc: 'Group adventures, beaches, and road trips.' },
  { id: 'ADVENTURE', label: 'Adventure Trip', group: 'Personal', desc: 'Treks, rafting, and high-energy trails.' },
  { id: 'LUXURY', label: 'Luxury Vacation', group: 'Personal', desc: 'Premium resorts and bespoke hospitality.' },
  { id: 'BUDGET', label: 'Budget Travel', group: 'Personal', desc: 'Smart stays and value-packed itineraries.' },
  { id: 'SCHOOL', label: 'School Trip', group: 'Educational', desc: 'Safe, supervised educational excursions.' },
  { id: 'COLLEGE', label: 'College Trip', group: 'Educational', desc: 'Student group tours and industrial visits.' },
  { id: 'UNIVERSITY', label: 'University / Study Tour', group: 'Educational', desc: 'Academic field trips and research visits.' },
  { id: 'CORPORATE', label: 'Corporate / Team Outing', group: 'Corporate', desc: 'Team building, retreats, and conferences.' },
  { id: 'PARENT', label: 'Parent / Senior Citizen', group: 'Special', desc: 'Relaxed pace, accessibility, and comfort.' },
  { id: 'PILGRIMAGE', label: 'Religious & Pilgrimage', group: 'Special', desc: 'Spiritual journeys with peaceful stays.' },
];

export const FALLBACK_IMG = 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=900';

export const handleImgError = (e) => {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = '1';
  e.currentTarget.src = FALLBACK_IMG;
};

export const recordRecentlyViewed = (dest) => {
  if (!dest?.destinationId) return;
  try {
    const prev = JSON.parse(localStorage.getItem('voyager_recent_dests') || '[]');
    const next = [
      {
        destinationId: dest.destinationId,
        destinationName: dest.destinationName,
        state: dest.state,
        imageUrl: dest.imageUrl,
      },
      ...prev.filter((d) => d.destinationId !== dest.destinationId),
    ].slice(0, 6);
    localStorage.setItem('voyager_recent_dests', JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
};

export const getRecentlyViewed = () => {
  try {
    return JSON.parse(localStorage.getItem('voyager_recent_dests') || '[]');
  } catch {
    return [];
  }
};
