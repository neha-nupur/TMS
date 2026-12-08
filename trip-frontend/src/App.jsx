import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './routes/ProtectedRoute';

// Public Pages
import Home from './pages/public/Home';
import Destinations from './pages/public/Destinations';
import DestinationDetail from './pages/public/DestinationDetail';
import Contact from './pages/public/Contact';
import {
  HotelsListPage,
  HotelDetailPage,
  ActivitiesListPage,
  ActivityDetailPage,
  FoodListPage,
} from './pages/public/CatalogueBrowsePages';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

// Auth Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Trip Builder & Booking
import TripBuilder from './pages/trip-planner/TripBuilder';
import PaymentPage from './pages/booking/PaymentPage';
import BookingSuccess from './pages/booking/BookingSuccess';
import TicketPage from './pages/booking/TicketPage';

// Group Trips, Dashboard & Admin
import GroupTripsPage from './pages/group-trips/GroupTripsPage';
import UserDashboard from './pages/dashboard/UserDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import TransportHub from './pages/transport/TransportHub';

const AppContent = () => {
  const location = useLocation();
  const hideNav = location.pathname.startsWith('/ticket/');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {!hideNav && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/destinations/:id" element={<DestinationDetail />} />
        <Route path="/trips" element={<Destinations />} />
        <Route path="/hotels" element={<HotelsListPage />} />
        <Route path="/hotel/:hotelId" element={<HotelDetailPage />} />
        <Route path="/activities" element={<ActivitiesListPage />} />
        <Route path="/activity/:activityId" element={<ActivityDetailPage />} />
        <Route path="/food" element={<FoodListPage />} />
        <Route path="/transport" element={<TransportHub />} />
        <Route path="/transport/:mode" element={<TransportHub />} />
        <Route path="/group-trips" element={<GroupTripsPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Trip Planning & Booking */}
        <Route path="/plan-trip" element={<TripBuilder />} />
        <Route path="/customize-trip/:tripId" element={<TripBuilder />} />
        <Route
          path="/checkout/:bookingId"
          element={
            <ProtectedRoute>
              <PaymentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking/success/:bookingId"
          element={
            <ProtectedRoute>
              <BookingSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ticket/:bookingId"
          element={
            <ProtectedRoute>
              <TicketPage />
            </ProtectedRoute>
          }
        />

        {/* User Dashboard */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <AppContent />
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
