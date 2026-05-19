
import React from 'react';
import { Route, Routes, BrowserRouter as Router, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext.jsx';
import { Toaster } from '@/components/ui/sonner';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import ProtectedRoute from '@/components/ProtectedRoute.jsx';
import HomePage from '@/pages/HomePage.jsx';
import LoginPage from '@/pages/LoginPage.jsx';
import SignupPage from '@/pages/SignupPage.jsx';
import SalesRepDashboard from '@/pages/SalesRepDashboard.jsx';
import ContactDetailPage from '@/pages/ContactDetailPage.jsx';
import ManagerDashboard from '@/pages/ManagerDashboard.jsx';
import TeamStatsPage from '@/pages/TeamStatsPage.jsx';
import SettingsPage from '@/pages/SettingsPage.jsx';

const DashboardRedirect = () => {
  const { currentUser } = useAuth();
  
  if (currentUser?.role === 'manager') {
    return <Navigate to="/team-leads" replace />;
  }
  return <Navigate to="/my-leads" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/my-leads"
            element={
              <ProtectedRoute requiredRole="sales_rep">
                <SalesRepDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/contact/:id"
            element={
              <ProtectedRoute>
                <ContactDetailPage />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/team-leads"
            element={
              <ProtectedRoute requiredRole="manager">
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/team-stats"
            element={
              <ProtectedRoute requiredRole="manager">
                <TeamStatsPage />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;
