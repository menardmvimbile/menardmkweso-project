import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Home, BedDouble, CalendarCheck, Newspaper,
  User, ChevronDown, ExternalLink, X, Eye, Shield,
} from 'lucide-react';

const websitePages = [
  { to: '/',                    label: 'Home',         icon: <Home size={13} /> },
  { to: '/rooms',               label: 'Rooms',        icon: <BedDouble size={13} /> },
  { to: '/book',                label: 'Book',         icon: <CalendarCheck size={13} /> },
  { to: '/news',                label: 'News',         icon: <Newspaper size={13} /> },
  { to: '/profile',             label: 'My Profile',   icon: <User size={13} /> },
];

export default function AdminBar() {
  const { user, isStaff } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [pagesOpen, setPagesOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Only render for staff/admin users
  if (!isStaff || !user || dismissed) return null;

  return (
    <>
      <div id="admin-bar" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '40px',
        background: 'linear-gradient(90deg, #0f0e0c 0%, #1a1812 60%, #0f0e0c 100%)',
        borderBottom: '1px solid rgba(201,168,76,0.35)',
        display: 'flex',
        alignItems: 'center',
        paddingInline: '1rem',
        gap: '0.25rem',
        zIndex: 99999,
        fontFamily: 'Inter, sans-serif',
        fontSize: '0.78rem',
      }}>

        {/* Left: Admin identity badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: '0.75rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)',
            borderRadius: '4px', padding: '0.2rem 0.6rem',
          }}>
            <Shield size={11} color="var(--gold, #c9a84c)" />
            <span style={{ color: 'var(--gold, #c9a84c)', fontWeight: 700, letterSpacing: '0.02em' }}>
              ADMIN VIEW
            </span>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.72rem' }}>
            {user.name}
            <span style={{ color: 'rgba(201,168,76,0.7)', marginLeft: '0.3rem', textTransform: 'capitalize' }}>
              ({user.role?.replace('_', ' ')})
            </span>
          </span>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.12)', marginInline: '0.5rem' }} />

        {/* Back to Dashboard */}
        <Link
          to="/admin"
          style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            color: 'rgba(255,255,255,0.75)', textDecoration: 'none',
            padding: '0.25rem 0.6rem', borderRadius: '4px',
            transition: 'all 0.15s', whiteSpace: 'nowrap',
            fontSize: '0.78rem',
          }}
          className="adminbar-link"
        >
          <LayoutDashboard size={13} />
          Admin Panel
        </Link>

        {/* Divider */}
        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.12)', marginInline: '0.25rem' }} />

        {/* Pages dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setPagesOpen(prev => !prev)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              color: 'rgba(255,255,255,0.75)', background: 'none', border: 'none',
              padding: '0.25rem 0.6rem', borderRadius: '4px',
              cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap',
              fontSize: '0.78rem',
            }}
            className="adminbar-link"
          >
            <Eye size={13} />
            Browse Pages
            <ChevronDown size={11} style={{ transition: 'transform 0.2s', transform: pagesOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
          </button>

          {pagesOpen && (
            <>
              {/* Backdrop */}
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 99998 }}
                onClick={() => setPagesOpen(false)}
              />
              {/* Dropdown */}
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0,
                background: '#1a1812', border: '1px solid rgba(201,168,76,0.25)',
                borderRadius: '6px', minWidth: '180px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
                zIndex: 99999, overflow: 'hidden',
              }}>
                {websitePages.map(page => (
                  <Link
                    key={page.to}
                    to={page.to}
                    onClick={() => setPagesOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.55rem',
                      padding: '0.55rem 1rem', color: 'rgba(255,255,255,0.72)',
                      textDecoration: 'none', fontSize: '0.82rem',
                      transition: 'all 0.14s',
                      background: location.pathname === page.to ? 'rgba(201,168,76,0.12)' : 'transparent',
                      borderLeft: location.pathname === page.to ? '2px solid var(--gold, #c9a84c)' : '2px solid transparent',
                    }}
                    className="adminbar-dropdown-link"
                  >
                    <span style={{ color: location.pathname === page.to ? 'var(--gold, #c9a84c)' : 'rgba(201,168,76,0.6)' }}>
                      {page.icon}
                    </span>
                    <span style={{ color: location.pathname === page.to ? 'var(--gold, #c9a84c)' : 'inherit' }}>
                      {page.label}
                    </span>
                    {location.pathname === page.to && (
                      <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: 'var(--gold, #c9a84c)', opacity: 0.7 }}>
                        current
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Current page indicator */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <ExternalLink size={11} />
            Viewing:&nbsp;
            <span style={{ color: 'rgba(201,168,76,0.8)', fontWeight: 600 }}>
              {location.pathname === '/' ? 'Home' :
               location.pathname.startsWith('/rooms') ? 'Rooms' :
               location.pathname.startsWith('/book') ? 'Booking' :
               location.pathname.startsWith('/news') ? 'News' :
               location.pathname.startsWith('/profile') ? 'Profile' :
               location.pathname}
            </span>
          </span>

          {/* Dismiss */}
          <button
            onClick={() => setDismissed(true)}
            title="Hide admin bar (refreshing the page will restore it)"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '4px', padding: '0.18rem 0.35rem', cursor: 'pointer',
              color: 'rgba(255,255,255,0.4)', transition: 'all 0.15s',
            }}
            className="adminbar-close"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Hover styles */}
      <style>{`
        .adminbar-link:hover {
          background: rgba(201,168,76,0.12) !important;
          color: #c9a84c !important;
        }
        .adminbar-dropdown-link:hover {
          background: rgba(201,168,76,0.1) !important;
          color: #c9a84c !important;
        }
        .adminbar-close:hover {
          background: rgba(255,255,255,0.12) !important;
          color: rgba(255,255,255,0.75) !important;
        }
      `}</style>
    </>
  );
}
