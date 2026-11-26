import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import MarkAttendance from './pages/student/MarkAttendance';
import ViewAttendance from './pages/student/ViewAttendance';
import LiveLocation from './pages/student/LiveLocation';
import GatePass from './pages/student/GatePass';

// Warden Pages
import WardenDashboard from './pages/warden/WardenDashboard';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

const DashboardRouter = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Redirect to role-specific dashboard
  switch (user.role) {
    case 'student':
      return <Navigate to="/student" />;
    case 'warden':
      return <Navigate to="/warden" />;
    case 'driver':
      return <Navigate to="/driver" />;
    case 'admin':
      return <Navigate to="/admin" />;
    default:
      return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Root Route - Redirect to role-specific dashboard */}
            <Route path="/" element={<DashboardRouter />} />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <StudentProfile />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/mark-attendance"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <MarkAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/view-attendance"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <ViewAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/live-location"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <LiveLocation />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/gatepass"
              element={
                <PrivateRoute allowedRoles={['student']}>
                  <GatePass />
                </PrivateRoute>
              }
            />

            {/* Warden Routes */}
            <Route
              path="/warden"
              element={
                <PrivateRoute allowedRoles={['warden']}>
                  <WardenDashboard />
                </PrivateRoute>
              }
            />

            {/* Driver Routes */}
            <Route
              path="/driver"
              element={
                <PrivateRoute allowedRoles={['driver']}>
                  <DriverDashboard />
                </PrivateRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
