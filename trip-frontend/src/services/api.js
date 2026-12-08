import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('voyager_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('voyager_token');
        localStorage.removeItem('voyager_user');
      }
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  const data = err?.response?.data;
  if (data?.details && typeof data.details === 'object') {
    const first = Object.values(data.details)[0];
    if (first) return String(first);
  }
  if (data?.message) return data.message;
  if (typeof data === 'string') return data;
  return err?.message || fallback;
};

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  sendOtp: (channel, target) => api.post('/auth/otp/send', { channel, target }).then((r) => r.data),
  verifyOtp: (channel, otp) => api.post('/auth/otp/verify', { channel, otp }).then((r) => r.data),
  getLoginHistory: () => api.get('/auth/login-history').then((r) => r.data),
};

export const catalogueApi = {
  getDestinations: () => api.get('/destinations').then((r) => r.data),
  searchDestinations: (q = '') => api.get('/destinations/search', { params: { q } }).then((r) => r.data),
  getDestinationById: (id) => api.get(`/destinations/${id}`).then((r) => r.data),
  getTrips: () => api.get('/trips').then((r) => r.data),
  getTripById: (id) => api.get(`/trips/${id}`).then((r) => r.data),
  getHotels: () => api.get('/hotels').then((r) => r.data),
  getHotelsByDestination: (destId) => api.get(`/hotels/destination/${destId}`).then((r) => r.data),
  getHotelById: (id) => api.get(`/hotels/${id}`).then((r) => r.data),
  getFood: () => api.get('/food').then((r) => r.data),
  getFoodByDestination: (destId) => api.get(`/food/destination/${destId}`).then((r) => r.data),
  getActivities: () => api.get('/activities').then((r) => r.data),
  getActivitiesByDestination: (destId) => api.get(`/activities/destination/${destId}`).then((r) => r.data),
  getActivityById: (id) => api.get(`/activities/${id}`).then((r) => r.data),
  getTransports: () => api.get('/transports').then((r) => r.data),
  searchTransports: (params) => api.get('/transports/search', { params }).then((r) => r.data),
};

export const tripPlanApi = {
  createPlan: (payload) => api.post('/trip-plans', payload).then((r) => r.data),
  getMyPlans: () => api.get('/trip-plans/my-plans').then((r) => r.data),
  getPlan: (id) => api.get(`/trip-plans/${id}`).then((r) => r.data),
  updatePlan: (id, payload) => api.put(`/trip-plans/${id}`, payload).then((r) => r.data),
  selectHotel: (id, payload) => api.post(`/trip-plans/${id}/hotel`, payload).then((r) => r.data),
  removeHotel: (id) => api.delete(`/trip-plans/${id}/hotel`).then((r) => r.data),
  selectDining: (id, payload) => api.post(`/trip-plans/${id}/dining`, payload).then((r) => r.data),
  removeDining: (id, foodId) => api.delete(`/trip-plans/${id}/dining/${foodId}`).then((r) => r.data),
  selectActivity: (id, payload) => api.post(`/trip-plans/${id}/activities`, payload).then((r) => r.data),
  removeActivity: (id, activityId) => api.delete(`/trip-plans/${id}/activities/${activityId}`).then((r) => r.data),
  selectTransport: (id, payload) => api.post(`/trip-plans/${id}/transport`, payload).then((r) => r.data),
  removeTransport: (id, direction) => api.delete(`/trip-plans/${id}/transport/${direction}`).then((r) => r.data),
  getPriceSummary: (id) => api.get(`/trip-plans/${id}/price-summary`).then((r) => r.data),
};

export const bookingApi = {
  createFromPlan: (payload) => api.post('/bookings/from-plan', payload).then((r) => r.data),
  getMyBookings: () => api.get('/bookings/my-bookings').then((r) => r.data),
  getDetail: (id) => api.get(`/bookings/${id}/detail`).then((r) => r.data),
  cancel: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason }).then((r) => r.data),
  downloadTicketPdf: (id) => api.get(`/bookings/${id}/ticket`, { responseType: 'blob' }).then((r) => r.data),
};

export const paymentApi = {
  getGatewayConfig: () => api.get('/payments/gateway-config').then((r) => r.data),
  createOrder: (payload) => api.post('/payments/create-order', payload).then((r) => r.data),
  verify: (payload) => api.post('/payments/verify', payload).then((r) => r.data),
  getMyPayments: () => api.get('/payments/my-payments').then((r) => r.data),
};

export const wishlistApi = {
  getAll: () => api.get('/wishlist').then((r) => r.data),
  add: (itemType, itemId) => api.post('/wishlist', { itemType, itemId }).then((r) => r.data),
  remove: (id) => api.delete(`/wishlist/${id}`).then((r) => r.data),
};

export const groupTripApi = {
  create: (payload) => api.post('/group-trips', payload).then((r) => r.data),
  getMine: () => api.get('/group-trips').then((r) => r.data),
  getById: (id) => api.get(`/group-trips/${id}`).then((r) => r.data),
  getByInvite: (code) => api.get(`/group-trips/invite/${code}`).then((r) => r.data),
  addParticipant: (id, payload) => api.post(`/group-trips/${id}/participants`, payload).then((r) => r.data),
};

export const adminApi = {
  getAnalytics: () => api.get('/admin/analytics').then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  updateUserStatus: (id, enabled) => api.patch(`/admin/users/${id}/status`, { enabled }).then((r) => r.data),
  getBookings: () => api.get('/admin/bookings').then((r) => r.data),
  updateBookingStatus: (id, bookingStatus) => api.patch(`/admin/bookings/${id}/status`, { bookingStatus }).then((r) => r.data),
  createDestination: (d) => api.post('/admin/destinations', d).then((r) => r.data),
  updateDestination: (id, d) => api.put(`/admin/destinations/${id}`, d).then((r) => r.data),
  deleteDestination: (id) => api.delete(`/admin/destinations/${id}`).then((r) => r.data),
  createHotel: (h) => api.post('/admin/hotels', h).then((r) => r.data),
  updateHotel: (id, h) => api.put(`/admin/hotels/${id}`, h).then((r) => r.data),
  deleteHotel: (id) => api.delete(`/admin/hotels/${id}`).then((r) => r.data),
  createFood: (f) => api.post('/admin/food', f).then((r) => r.data),
  updateFood: (id, f) => api.put(`/admin/food/${id}`, f).then((r) => r.data),
  deleteFood: (id) => api.delete(`/admin/food/${id}`).then((r) => r.data),
  createActivity: (a) => api.post('/admin/activities', a).then((r) => r.data),
  updateActivity: (id, a) => api.put(`/admin/activities/${id}`, a).then((r) => r.data),
  deleteActivity: (id) => api.delete(`/admin/activities/${id}`).then((r) => r.data),
  createTransport: (t) => api.post('/admin/transports', t).then((r) => r.data),
  updateTransport: (id, t) => api.put(`/admin/transports/${id}`, t).then((r) => r.data),
  deleteTransport: (id) => api.delete(`/admin/transports/${id}`).then((r) => r.data),
  getTransportOverview: () => api.get('/admin/transport/overview').then((r) => r.data),
};

export const publicApi = {
  submitContact: (payload) => api.post('/contact', payload).then((r) => r.data),
  subscribe: (email) => api.post('/subscribers', { email }).then((r) => r.data),
  getHealth: () => api.get('/health').then((r) => r.data),
};

export const reviewApi = {
  getReviews: (targetType, targetId) =>
    api.get('/reviews', { params: targetType && targetId ? { targetType, targetId } : {} }).then((r) => r.data),
  addReview: (payload) => api.post('/reviews', payload).then((r) => r.data),
};

export const notificationApi = {
  getAll: () => api.get('/notifications').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.post('/notifications/read-all').then((r) => r.data),
};

export const transportV2Api = {
  searchLocations: (mode, q = '') =>
    api.get('/v2/transport/locations', { params: { mode, q } }).then((r) => r.data),
  getProviderStatuses: () =>
    api.get('/v2/transport/providers/status').then((r) => r.data),
  searchTrains: (payload) =>
    api.post('/v2/transport/trains/search', payload).then((r) => r.data),
  getTrainSchedule: (trainNumber) =>
    api.get(`/v2/transport/trains/${encodeURIComponent(trainNumber)}/schedule`).then((r) => r.data),
  getTrainAvailability: (trainNumber, params) =>
    api.get(`/v2/transport/trains/${encodeURIComponent(trainNumber)}/availability`, { params }).then((r) => r.data),
  getTrainFare: (trainNumber, params) =>
    api.get(`/v2/transport/trains/${encodeURIComponent(trainNumber)}/fare`, { params }).then((r) => r.data),
  getTrainLiveStatus: (trainNumber, date) =>
    api.get('/v2/transport/trains/live-status', { params: { trainNumber, date } }).then((r) => r.data),
  searchFlights: (payload) =>
    api.post('/v2/transport/flights/search', payload).then((r) => r.data),
  revalidateFlight: (offerId) =>
    api.get(`/v2/transport/flights/revalidate/${encodeURIComponent(offerId)}`).then((r) => r.data),
  searchBuses: (payload) =>
    api.post('/v2/transport/buses/search', payload).then((r) => r.data),
  searchCabs: (payload) =>
    api.post('/v2/transport/cabs/search', payload).then((r) => r.data),
  getRecentSearches: () =>
    api.get('/v2/transport/recent-searches').then((r) => r.data),
  createBooking: (payload) =>
    api.post('/v2/transport/bookings', payload).then((r) => r.data),
  getMyBookings: () =>
    api.get('/v2/transport/bookings/my').then((r) => r.data),
  getBookingDetail: (id) =>
    api.get(`/v2/transport/bookings/${id}`).then((r) => r.data),
  createPaymentOrder: (id, paymentMethod = 'UPI') =>
    api.post(`/v2/transport/bookings/${id}/payment/create-order`, { paymentMethod }).then((r) => r.data),
  verifyPayment: (id, payload) =>
    api.post(`/v2/transport/bookings/${id}/payment/verify`, payload).then((r) => r.data),
  cancelBooking: (id, reason) =>
    api.post(`/v2/transport/bookings/${id}/cancel`, { reason }).then((r) => r.data),
};

export default api;
