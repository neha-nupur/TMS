import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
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
import DestinationDetail from './pages/DestinationDetail';
import PopularDestinations from './pages/PopularDestinations';
import InternationalTrips from './pages/InternationalTrips';
import DomesticTrips from './pages/DomesticTrips';
import HotelsPage from './pages/HotelsPage';

// Dashboard Imports
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';

const AppContent = () => {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Hide global Navbar when on Dashboard routes */}
      {!isDashboard && <Navbar />}
      
      <Routes>
        {/* Public Routes */}
        <Route path="/destinations/popular" element={<PopularDestinations />} />
        <Route path="/destinations/international" element={<InternationalTrips />} />
        <Route path="/destinations/domestic" element={<DomesticTrips />} />
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/hotels" element={<HotelsPage />} />
        <Route path="/food/:hotelId" element={<div className="min-h-screen flex items-center justify-center bg-gray-50"><h1 className="text-4xl font-black text-gray-400">Food Selection Coming Soon</h1></div>} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/trip/:tripId" element={<TripDetail />} />
        <Route path="/destination/:destinationId" element={<DestinationDetail />} />
        <Route path="/trips/college" element={<CollegeTrips />} />
        <Route path="/trips/school" element={<SchoolTrips />} />
        <Route path="/trips/family" element={<FamilyTrips />} />
        <Route path="/trips/friends" element={<FriendsTrips />} />
        <Route path="/trips/trekking" element={<TrekkingTrips />} />
        <Route path="/trips/seasonal" element={<SeasonalTrips />} />

        {/* Protected Dashboard Routes */}
        <Route 
          path="/dashboard/*" 
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Routes>
                  <Route index element={<DashboardHome />} />
                  <Route path="my-trips" element={<div className="p-10 text-2xl font-black text-gray-400">My Trips Content Coming Soon...</div>} />
                  <Route path="wishlist" element={<div className="p-10 text-2xl font-black text-gray-400">Wishlist Content Coming Soon...</div>} />
                  <Route path="settings" element={<div className="p-10 text-2xl font-black text-gray-400">Profile Settings Coming Soon...</div>} />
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
