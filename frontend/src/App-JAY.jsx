import React, { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

import Home from './pages/Home.jsx';
import Signup from './pages/Signup.jsx';
import Login from './pages/Login.jsx';
import SymptomChecker from './pages/SymptomChecker.jsx';
import Doctors from './pages/Doctors.jsx';
import DoctorProfile from './pages/DoctorProfile.jsx';
import Booking from './pages/Booking.jsx';
import MyHistory from './pages/MyHistory.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Assistant from './pages/Assistant.jsx';
import NearbyCare from './pages/NearbyCare.jsx';
import EmergencyContacts from './pages/EmergencyContacts.jsx';

const App = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { user, logout } = useAuth();
  const firstRender = useRef(true);

  useEffect(() => {
    // React Router marks browser Back and Forward as POP. Clear an existing
    // auth session whenever the user moves through browser history, so an
    // old authenticated page cannot reappear after Back -> Forward.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (navigationType === 'POP' && user) logout();
  }, [location.key, navigationType, user, logout]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/check" element={<SymptomChecker />} />
        <Route path="/assistant" element={<ProtectedRoute><Assistant /></ProtectedRoute>} />
        <Route path="/nearby-care" element={<NearbyCare />} />
        <Route path="/emergency-contacts" element={<ProtectedRoute><EmergencyContacts /></ProtectedRoute>} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/book/:id" element={<Booking />} />
        <Route
          path="/my-history"
          element={
            <ProtectedRoute>
              <MyHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};

export default App;
