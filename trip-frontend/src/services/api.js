import axios from 'axios';
import { hydrateTrips, hydrateTrip } from './tripHydration';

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
    return hydrateTrips(response.data);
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
    return hydrateTrip(response.data);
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
    const data = response.data;
    if (Array.isArray(data)) {
      return data.map(booking => ({
        ...booking,
        trip: booking.trip ? hydrateTrip(booking.trip) : null
      }));
    }
    return data;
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
 * CREATE NEW HOTEL SELECTION
 */
export const createHotel = async (hotelData) => {
  try {
    const response = await api.post('/hotels', hotelData);
    return response.data;
  } catch (error) {
    console.error('Error saving hotel selection:', error);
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
 * CREATE NEW FOOD SELECTION
 */
export const createFood = async (foodData) => {
  try {
    const response = await api.post('/food', foodData);
    return response.data;
  } catch (error) {
    console.error('Error saving food selection:', error);
    throw error;
  }
};

/** 
 * TRANSPORTS ENTITY 
 */
export const fetchTransports = async () => {
  try {
    const response = await api.get('/transports');
    return response.data;
  } catch (error) {
    console.error('Error fetching transports:', error);
    throw error;
  }
};

/** 
 * CREATE NEW TRANSPORT SELECTION
 */
export const createTransport = async (transportData) => {
  try {
    const response = await api.post('/transports', transportData);
    return response.data;
  } catch (error) {
    console.error('Error saving transport selection:', error);
    throw error;
  }
};

/**
 * ACTIVITY SELECTION
 */
export const createActivity = async (activityData) => {
  try {
    const response = await api.post('/activities', activityData);
    return response.data;
  } catch (error) {
    console.error('Error saving activity selection:', error);
    throw error;
  }
};

/**
 * EXPENSE SELECTION
 */
export const createExpense = async (expenseData) => {
  try {
    const response = await api.post('/expenses', expenseData);
    return response.data;
  } catch (error) {
    console.error('Error saving expense records:', error);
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

