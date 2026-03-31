import axios from 'axios';

// Reusable Base URL for all API calls
const BASE_URL = 'http://localhost:8080/api';

// Create a clean axios instance for the backend
const api = axios.create({
  baseURL: BASE_URL,
});

/** 
 * TRIPS ENTITY 
 */
export const fetchTrips = async () => {
  try {
    const response = await api.get('/trips');
    return response.data;
  } catch (error) {
    console.error('Error fetching trips:', error);
    throw error;
  }
};

/** 
 * FETCH SINGLE TRIP BY ID
 */
export const fetchTripById = async (tripId) => {
  try {
    const response = await api.get(`/trips/${tripId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching trip with ID ${tripId}:`, error);
    throw error;
  }
};

/** 
 * ACTIVITIES ENTITY 
 */
export const fetchActivities = async () => {
  try {
    const response = await api.get('/activities');
    return response.data;
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw error;
  }
};

/** 
 * USERS ENTITY 
 */
export const fetchUsers = async () => {
  try {
    const response = await api.get('/users');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/** 
 * DESTINATIONS ENTITY 
 */
export const fetchDestinations = async () => {
  try {
    const response = await api.get('/destinations');
    return response.data;
  } catch (error) {
    console.error('Error fetching destinations:', error);
    throw error;
  }
};

/** 
 * BOOKINGS ENTITY 
 */
export const fetchBookings = async () => {
  try {
    const response = await api.get('/bookings');
    return response.data;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
};

/** 
 * FETCH USER SPECIFIC BOOKINGS
 */
export const fetchBookingsByUserId = async (userId) => {
  try {
    const response = await api.get(`/bookings/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching bookings for user ${userId}:`, error);
    throw error;
  }
};

/** 
 * CREATE NEW BOOKING
 */
export const createBooking = async (bookingData) => {
  try {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
};

/** 
 * CREATE NEW PAYMENT
 */
export const createPayment = async (paymentData) => {
  try {
    const response = await api.post('/payments', paymentData);
    return response.data;
  } catch (error) {
    console.error('Error creating payment:', error);
    throw error;
  }
};

/** 
 * UPDATE EXISTING BOOKING
 */
export const updateBooking = async (bookingId, bookingData) => {
  try {
    const response = await api.patch(`/bookings/${bookingId}`, bookingData);
    return response.data;
  } catch (error) {
    console.error(`Error updating booking ${bookingId}:`, error);
    throw error;
  }
};
/** 
 * HOTELS ENTITY 
 */
export const fetchHotels = async () => {
  try {
    const response = await api.get('/hotels');
    return response.data;
  } catch (error) {
    console.error('Error fetching hotels:', error);
    throw error;
  }
};

/** 
 * FETCH SINGLE HOTEL BY ID
 */
export const fetchHotelById = async (hotelId) => {
  try {
    const response = await api.get(`/hotels/${hotelId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching hotel with ID ${hotelId}:`, error);
    throw error;
  }
};

/** 
 * FOOD ENTITY 
 */
export const fetchFood = async () => {
  try {
    const response = await api.get('/food');
    return response.data;
  } catch (error) {
    console.error('Error fetching food items:', error);
    throw error;
  }
};

/** 
 * CREATE USER (Registration)
 */
export const createUser = async (userData) => {
  try {
    const response = await api.post('/users', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export default api;

