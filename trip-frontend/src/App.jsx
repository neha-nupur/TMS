import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Trips from './pages/Trips';
import CollegeTrips from './pages/categories/CollegeTrips';
import SchoolTrips from './pages/categories/SchoolTrips';
import FamilyTrips from './pages/categories/FamilyTrips';
import FriendsTrips from './pages/categories/FriendsTrips';
import TrekkingTrips from './pages/categories/TrekkingTrips';
import SeasonalTrips from './pages/categories/SeasonalTrips';
import TripDetail from './pages/TripDetail';
import HotelsPage from './pages/HotelsPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ActivityDetail from './pages/ActivityDetail';
import HotelDetail from './pages/HotelDetail';
import FoodPage from './pages/FoodPage';
import FoodDetail from './pages/FoodDetail';
import CustomizeTrip from './pages/CustomizeTrip';
import PaymentSuccess from './pages/PaymentSuccess';
import Ticket from './pages/Ticket';

// Dashboard Imports
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import MyTrips from './pages/dashboard/MyTrips';
import Wishlist from './pages/dashboard/Wishlist';
import DashboardSettings from './pages/dashboard/Settings';

const AppContent = () => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');
  // Hide navbar on ticket page too (full-screen print)
  const isTicket = location.pathname.startsWith('/ticket/');

  return (
    <div className="min-h-screen bg-white transition-colors duration-300">
      {!isDashboard && !isTicket && <Navbar />}

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/hotels" element={<HotelsPage />} />
        <Route path="/hotels/:tripId" element={<HotelsPage />} />
        <Route path="/hotel/:hotelId" element={<HotelDetail />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/:type" element={<ActivitiesPage />} />
        <Route path="/activity/:activityId" element={<ActivityDetail />} />
        <Route path="/food" element={<FoodPage />} />
        <Route path="/food/trip/:tripId" element={<FoodPage />} />
        <Route path="/food/detail/:foodId" element={<FoodDetail />} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/trip/:tripId" element={<TripDetail />} />
        <Route path="/customize-trip/:tripId" element={<CustomizeTrip />} />
        <Route path="/trips/college" element={<CollegeTrips />} />
        <Route path="/trips/school" element={<SchoolTrips />} />
        <Route path="/trips/family" element={<FamilyTrips />} />
        <Route path="/trips/friends" element={<FriendsTrips />} />
        <Route path="/trips/trekking" element={<TrekkingTrips />} />
        <Route path="/trips/seasonal" element={<SeasonalTrips />} />

        {/* Post-booking flow */}
        <Route path="/booking/success" element={<PaymentSuccess />} />
        <Route path="/ticket/:bookingId" element={<Ticket />} />

        {/* Protected Dashboard Routes */}
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Routes>
                  <Route index element={<DashboardHome />} />
                  <Route path="my-trips" element={<MyTrips />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="settings" element={<DashboardSettings />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
