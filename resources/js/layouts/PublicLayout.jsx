import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AdminBar from '../components/AdminBar';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { isStaff } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Floating admin toolbar — only visible when a staff/admin user is browsing */}
      <AdminBar />

      {/* Push entire layout down when admin bar is present */}
      <div style={{ paddingTop: isStaff ? '40px' : '0' }}>
        <Navbar />
        <main style={{ flex: 1, paddingTop: '80px' }}>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
