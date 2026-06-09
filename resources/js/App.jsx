import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth }     from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider }    from './context/ThemeContext';
import api from './api/axios';

import PublicLayout  from './layouts/PublicLayout';
import AdminLayout   from './layouts/AdminLayout';

import HomePage               from './pages/HomePage';
import RoomsPage              from './pages/RoomsPage';
import RoomDetailPage         from './pages/RoomDetailPage';
import BookingPage            from './pages/BookingPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import NewsPage               from './pages/NewsPage';
import NewsDetailPage         from './pages/NewsDetailPage';
import LoginPage              from './pages/LoginPage';
import RegisterPage           from './pages/RegisterPage';
import ProfilePage            from './pages/ProfilePage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRooms     from './pages/admin/AdminRooms';
import AdminRoomForm  from './pages/admin/AdminRoomForm';
import AdminBookings  from './pages/admin/AdminBookings';
import AdminNews      from './pages/admin/AdminNews';
import AdminNewsForm  from './pages/admin/AdminNewsForm';
import AdminVideos    from './pages/admin/AdminVideos';
import AdminUsers     from './pages/admin/AdminUsers';
import AdminReports   from './pages/admin/AdminReports';
import AdminSettings  from './pages/admin/AdminSettings';
import AdminPurchases from './pages/admin/AdminPurchases';
import AdminPayroll   from './pages/admin/AdminPayroll';
import AdminPayments  from './pages/admin/AdminPayments';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 0 },
  },
});

function MaintenancePage({ message }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--charcoal)',
      color: 'var(--text)',
      padding: '2rem',
      textAlign: 'center'
    }}>
      <div style={{
        maxWidth: '550px',
        padding: '3rem',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ fontSize: '4.5rem', marginBottom: '1.5rem' }}>🏨</div>
        <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--gold)', marginBottom: '1rem' }}>
          Temporarily Switched Off
        </h1>
        <div style={{ height: '3px', width: '60px', background: 'var(--gold)', margin: '0 auto 1.5rem' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: '1.8', marginBottom: '2rem', whiteSpace: 'pre-line' }}>
          {message || 'Mango Executive Lodge is currently undergoing scheduled maintenance or has been temporarily switched off by the administrator. Please try again later.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <a href="/login" style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.75rem 1.8rem',
            background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))',
            color: '#050506',
            fontWeight: '700',
            borderRadius: 'var(--radius-sm)',
            textDecoration: 'none',
            fontSize: '0.88rem'
          }}>
            Staff / Admin Portal
          </a>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { isStaff } = useAuth();
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data),
    staleTime: 30000,
  });

  const isMaintenance = settings?.website_maintenance_mode === 'active';

  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route index                      element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <HomePage />} />
        <Route path="rooms"               element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <RoomsPage />} />
        <Route path="rooms/:id"           element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <RoomDetailPage />} />
        <Route path="book"                element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <BookingPage />} />
        <Route path="book/:roomId"        element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <BookingPage />} />
        <Route path="booking-confirmation" element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <BookingConfirmationPage />} />
        <Route path="news"                element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <NewsPage />} />
        <Route path="news/:slug"          element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <NewsDetailPage />} />
        <Route path="profile"             element={isMaintenance && !isStaff ? <MaintenancePage message={settings?.website_maintenance_message} /> : <ProfilePage />} />
      </Route>

      {/* Auth */}
      <Route path="login"    element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />

      {/* Admin */}
      <Route path="admin" element={<AdminLayout />}>
        <Route index                  element={<AdminDashboard />} />
        <Route path="rooms"           element={<AdminRooms />} />
        <Route path="rooms/new"       element={<AdminRoomForm />} />
        <Route path="rooms/:id/edit"  element={<AdminRoomForm />} />
        <Route path="bookings"        element={<AdminBookings />} />
        <Route path="news"            element={<AdminNews />} />
        <Route path="news/new"        element={<AdminNewsForm />} />
        <Route path="news/:id/edit"   element={<AdminNewsForm />} />
        <Route path="videos"          element={<AdminVideos />} />
        <Route path="users"           element={<AdminUsers />} />
        <Route path="reports"         element={<AdminReports />} />
        <Route path="settings"        element={<AdminSettings />} />
        <Route path="purchases"       element={<AdminPurchases />} />
        <Route path="payroll"         element={<AdminPayroll />} />
        <Route path="payments"        element={<AdminPayments />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <LanguageProvider>
            <BrowserRouter>
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: 'var(--surface)',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                    fontSize: '0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    boxShadow: 'var(--shadow)',
                  },
                  success: { iconTheme: { primary: 'var(--gold)', secondary: '#0f0e0c' } },
                }}
              />
              <AppContent />
            </BrowserRouter>
          </LanguageProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
