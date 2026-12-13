import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute, AdminRoute } from '@/components/layout/Navbar';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import EventsPage from '@/pages/EventsPage';
import EventPage from '@/pages/EventPage';
import BookingsPage from '@/pages/BookingsPage';
import AdminEventsPage from '@/pages/AdminEventsPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Outlet />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      {
        path: 'events',
        element: (
          <ProtectedRoute>
            <EventsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events/:id',
        element: (
          <ProtectedRoute>
            <EventPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'bookings',
        element: (
          <ProtectedRoute>
            <BookingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute>
            <AdminRoute>
              <AdminEventsPage />
            </AdminRoute>
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <Navigate to="/events" replace /> },
    ],
  },
]);

export default router;
