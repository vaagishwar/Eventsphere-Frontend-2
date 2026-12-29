import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/Toast';

import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import VerifyOtpPage from './pages/VerifyOtpPage';
import UserDashboardPage from './pages/UserDashboardPage';
import OrganizerDashboardPage from './pages/OrganizerDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AllEventsPage from './pages/AllEventsPage';
import EventDetailsPage from './pages/EventDetailsPage';
import CreateEventPage from './pages/CreateEventPage';
import BookingPage from './pages/BookingPage';
import ProfilePage from './pages/ProfilePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

// Protected Route wrapper
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app">
        <div className="w-8 h-8 border-4 border-black dark:border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={homeForRole(user?.role)} replace />;
  }

  return children;
}

function homeForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'organizer') return '/organizer';
  if (role === 'user') return '/dashboard';
  return '/';
}

function HomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center" aria-label="Loading session"><div className="h-8 w-8 animate-spin rounded-full border-4 border-outline border-t-zinc-900" /></div>;
  return <Navigate to={isAuthenticated ? homeForRole(user?.role) : '/welcome'} replace />;
}

function NotFoundPage() {
  const { user } = useAuth();
  return <main className="grid min-h-screen place-items-center bg-app p-6 text-ink"><div className="text-center"><p className="text-sm font-semibold uppercase tracking-widest text-brand">404</p><h1 className="mt-3 text-3xl font-bold">Page not found</h1><p className="mt-2 text-muted">That EventSphere page doesn’t exist.</p><a className="mt-6 inline-flex rounded-xl bg-zinc-900 px-5 py-3 font-semibold text-white hover:bg-zinc-700 dark:bg-indigo-300 dark:text-slate-950 dark:hover:bg-indigo-200" href={homeForRole(user?.role)}>Go to your homepage</a></div></main>;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/welcome" element={<HomePage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />
              <Route path="/events" element={<ProtectedRoute allowedRoles={['user', 'organizer', 'admin']}><AllEventsPage /></ProtectedRoute>} />
              <Route path="/events/:id" element={<ProtectedRoute allowedRoles={['user', 'organizer', 'admin']}><EventDetailsPage /></ProtectedRoute>} />

              {/* Authenticated User Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/events/:id/book"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <BookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Organizer Routes */}
              <Route
                path="/organizer"
                element={
                  <ProtectedRoute allowedRoles={['organizer']}>
                    <OrganizerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organizer/create-event"
                element={
                  <ProtectedRoute allowedRoles={['organizer']}>
                    <CreateEventPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/organizer/events/:id/edit" element={<ProtectedRoute allowedRoles={['organizer']}><CreateEventPage /></ProtectedRoute>} />
              <Route
                path="/organizer/events/:id/analytics"
                element={
                  <ProtectedRoute allowedRoles={['organizer']}>
                    <EventDetailsPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
