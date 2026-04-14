import { destinationImages, fallbackImages } from '../data/tripsData';

/**
 * Realistic base prices per destination keyword (in INR).
 * Used as a fallback when the backend does not supply a price.
 */
const destinationPrices = {
  // Domestic – India
  'Manali':      12999,
  'Shimla':      9499,
  'Darjeeling':  10999,
  'Kashmir':     18999,
  'Ladakh':      45000,
  'Leh':         45000,
  'Rishikesh':   8999,
  'Uttarakhand': 8999,
  'Goa':         7499,
  'Kerala':      16500,
  'Munnar':      11000,
  'Alleppey':    16500,
  'Jaipur':      11000,
  'Udaipur':     13500,
  'Rajasthan':   13500,
  'Agra':        9500,
  'Varanasi':    8500,
  'Andaman':     24999,
  'Mumbai':      7999,
  'Delhi':       6999,
  // International (stored in INR equiv)
  'Bali':        55000,
  'Thailand':    49000,
  'Singapore':   65000,
  'Dubai':       72000,
  'Maldives':    125000,
  'Paris':       110000,
  'London':      115000,
  'Switzerland': 145000,
  'Japan':       135000,
  'Italy':       105000,
  'Greece':      98000,
  'Turkey':      75000,
  'Vietnam':     52000,
  'New':         95000,   // "New York"
};

/**
 * Hydrates a trip object from the backend with high-quality frontend assets.
 *
 * @param {Object} trip - The trip object from backend
 * @param {number} index - Optional index for deterministic fallback
 * @returns {Object} Hydrated trip object
 */
export const hydrateTrip = (trip, index = 0) => {
  if (!trip) return null;

  const title = trip.tripTitle || '';
  const dest = trip.destination || '';
  
  // 1. Try to find a match in destinationImages using title or destination keyword
  let selectedImage = null;
  
  // Combine keywords to search
  const keywords = [...title.split(' '), ...dest.split(' ')];
  
  for (const keyword of keywords) {
    const cleanKeyword = keyword.replace(/[,.]/g, '').trim();
    if (destinationImages[cleanKeyword]) {
      selectedImage = destinationImages[cleanKeyword];
      break;
    }
  }

  // 2. If no direct destination match, try category matching
  if (!selectedImage) {
    if (title.toLowerCase().includes('beach')) selectedImage = destinationImages['Beach'];
    else if (title.toLowerCase().includes('mountain') || title.toLowerCase().includes('trek')) selectedImage = destinationImages['Mountain'];
    else if (title.toLowerCase().includes('city') || title.toLowerCase().includes('tour')) selectedImage = destinationImages['City'];
  }

  // 3. Deterministic fallback from rotation list
  if (!selectedImage) {
    selectedImage = fallbackImages[index % fallbackImages.length];
  }

  return {
    ...trip,
    // Add curated image
    image: selectedImage,
    // Add extra metadata if missing from backend
    rating: trip.rating || (4.5 + (Math.random() * 0.4)).toFixed(1),
    reviews: trip.reviews || Math.floor(Math.random() * 50) + 10,
    // Ensure all required fields have defaults to prevent UI crashes
    tripTitle: title || 'Signature Voyage',
    destination: dest || 'Global Destination',
    price: trip.price || (() => {
      const searchText = `${trip.tripTitle || ''} ${trip.destination || ''}`;
      for (const [key, price] of Object.entries(destinationPrices)) {
        if (searchText.toLowerCase().includes(key.toLowerCase())) return price;
      }
      return 9999; // generic fallback
    })(),
  };
};

/**
 * Hydrates a list of trips.
 */
export const hydrateTrips = (trips) => {
  if (!Array.isArray(trips)) return [];
  return trips.map((trip, index) => hydrateTrip(trip, index));
};
