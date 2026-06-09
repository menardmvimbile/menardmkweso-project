import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, BedDouble, CalendarCheck, Newspaper,
  LogOut, Menu, X, Hotel, ChevronRight, Users, BarChart,
  User, ChevronDown, Globe, Settings, ShoppingCart, Wallet,
  ExternalLink, Video, CreditCard, Bell
} from 'lucide-react';

const navItems = [
  { to: '/admin',            label: 'Dashboard',  icon: <LayoutDashboard size={17} />, end: true, roles: null },
  { to: '/admin/rooms',      label: 'Rooms',       icon: <BedDouble size={17} />,       roles: null },
  { to: '/admin/bookings',   label: 'Bookings',    icon: <CalendarCheck size={17} />,   roles: null },
  { to: '/admin/news',       label: 'News',        icon: <Newspaper size={17} />,       roles: null },
  { to: '/admin/videos',     label: 'Videos',      icon: <Video size={17} />,           roles: null },
  { to: '/admin/purchases',  label: 'Purchases',   icon: <ShoppingCart size={17} />,    roles: ['admin','manager','accountant'] },
  { to: '/admin/payroll',    label: 'Payroll',     icon: <Wallet size={17} />,          roles: ['admin','manager','accountant'] },
  { to: '/admin/reports',    label: 'Reports',     icon: <BarChart size={17} />,        roles: null },
  { to: '/admin/payments',   label: 'Payments',    icon: <CreditCard size={17} />,      roles: ['admin','manager','accountant','cashier'] },
  { to: '/admin/users',      label: 'Users',       icon: <Users size={17} />,           roles: ['admin'] },
  { to: '/admin/settings',   label: 'Settings',    icon: <Settings size={17} />,        roles: ['admin'] },
];

/* Map path → breadcrumb label */
const breadcrumbMap = {
  '/admin':           'Dashboard',
  '/admin/rooms':     'Rooms',
  '/admin/bookings':  'Bookings',
  '/admin/news':      'News',
  '/admin/videos':    'Videos',
  '/admin/purchases': 'Purchases',
  '/admin/payroll':   'Payroll',
  '/admin/reports':   'Reports',
  '/admin/payments':  'Payments',
  '/admin/users':     'Users',
  '/admin/settings':  'Settings',
};

const navVariants = {
  hidden: { opacity: 0, x: -8 },
  show:   { opacity: 1, x: 0,  transition: { staggerChildren: 0.05 } },
};
const navItemVar = {
  hidden: { opacity: 0, x: -10 },
  show:   { opacity: 1, x: 0 },
};

export default function AdminLayout() {
  const { user, logout, isAdmin, isStaff } = useAuth();
  const { language, setLanguage, t }        = useLanguage();
  const userRole   = user?.role;
  const navigate   = useNavigate();
  const location   = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  /* Current page label for topbar */
  const pageLabel = breadcrumbMap[location.pathname] || '';

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user)    return <Navigate to="/login" replace />;
  if (!isStaff) return <Navigate to="/"     replace />;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const filteredNav = navItems.filter(item => {
    if (item.roles === null) return true;
    if (isAdmin) return true;
    return item.roles.includes(userRole);
  });

  return (
    <div className="admin-layout">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.55)',
                     zIndex:99, backdropFilter:'blur(3px)', cursor:'pointer' }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--gold)' }}>
              <div style={{
                width:32, height:32, borderRadius:8,
                background:'linear-gradient(135deg,var(--gold),var(--gold-dark))',
                display:'flex', alignItems:'center', justifyContent:'center',
                flexShrink:0, boxShadow:'0 2px 8px rgba(184,136,42,0.3)'
              }}>
                <Hotel size={17} color="#06050a" />
              </div>
              <div style={{ lineHeight:1.2 }}>
                <div style={{ fontFamily:'Playfair Display,serif', fontWeight:700, fontSize:'0.95rem', color:'var(--text)' }}>
                  Mango Lodge
                </div>
                <div style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontWeight:500 }}>Admin Portal</div>
              </div>
            </span>
            <button
              className="sidebar-close"
              style={{ background:'none', color:'var(--text-muted)', padding:'0.2rem',
                       borderRadius:'var(--radius-sm)', display:'none' }}
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* User card */}
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ minWidth:0 }}>
            <div style={{ fontSize:'0.85rem', fontWeight:700, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ fontSize:'0.70rem', color:'var(--gold)', textTransform:'capitalize', marginTop:'0.1rem', fontWeight:600 }}>
              {user?.role?.replace('_', ' ')}
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="sidebar-nav">
          <div style={{ padding:'0.4rem 1.1rem 0.25rem', fontSize:'0.64rem', fontWeight:800,
                        color:'var(--text-muted)', letterSpacing:'0.12em', textTransform:'uppercase' }}>
            Navigation
          </div>
          <motion.div initial="hidden" animate="show" variants={navVariants}>
            {filteredNav.map((item) => (
              <motion.div key={item.to} variants={navItemVar}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span style={{ flexShrink:0 }}>{item.icon}</span>
                  <span style={{ flex:1 }}>{t(item.label.toLowerCase())}</span>
                  <ChevronRight size={12} style={{ opacity:0.3, flexShrink:0 }} />
                </NavLink>
              </motion.div>
            ))}
          </motion.div>
        </nav>

        {/* View Website */}
        <div style={{ padding:'0.6rem 0.75rem', borderTop:'1px solid var(--border)' }}>
          <NavLink
            to="/"
            className="nav-item"
            style={{ gap:'0.6rem', color:'var(--text-muted)', fontSize:'0.84rem' }}
            onClick={() => setSidebarOpen(false)}
          >
            <ExternalLink size={15} />
            <span style={{ flex:1 }}>View Website</span>
            <ChevronRight size={12} style={{ opacity:0.3 }} />
          </NavLink>
        </div>

        {/* Sign-out */}
        <div style={{ padding:'0.6rem 0.75rem', borderTop:'1px solid var(--border)' }}>
          <button
            onClick={handleLogout}
            className="nav-item w-full"
            style={{ justifyContent:'flex-start', gap:'0.6rem', color:'var(--danger)',
                     border:'none', background:'none', width:'100%' }}
          >
            <LogOut size={15} />
            <span style={{ flex:1, textAlign:'left' }}>{t('sign_out')}</span>
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="admin-content">
        {/* Topbar */}
        <header className="admin-topbar">
          {/* Hamburger (mobile) */}
          <button
            className="btn btn-ghost btn-icon sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={19} />
          </button>

          {/* Page breadcrumb */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flex:1, marginLeft:'0.75rem' }}>
            <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:500 }}>Admin</span>
            {pageLabel && (
              <>
                <ChevronRight size={12} style={{ color:'var(--text-muted)', opacity:0.5 }} />
                <span style={{ fontSize:'0.85rem', color:'var(--text)', fontWeight:700 }}>{pageLabel}</span>
              </>
            )}
          </div>

          {/* Right controls */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>

            {/* Language toggle */}
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}
              style={{ textTransform:'uppercase', fontWeight:700, gap:'0.35rem', fontSize:'0.78rem' }}
              title="Toggle Language"
            >
              <Globe size={14} /> {language}
            </button>

            {/* Profile dropdown */}
            <div ref={profileRef} style={{ position:'relative' }}>
              <button
                onClick={() => setProfileOpen(prev => !prev)}
                className="topbar-profile-btn"
                aria-label="Profile menu"
              >
                <div className="topbar-avatar">{user?.name?.[0]?.toUpperCase()}</div>
                <div style={{ textAlign:'left', display:'flex', flexDirection:'column', lineHeight:1.25 }}>
                  <span style={{ fontSize:'0.83rem', fontWeight:700, color:'var(--text)',
                                 whiteSpace:'nowrap', maxWidth:110, overflow:'hidden', textOverflow:'ellipsis' }}>
                    {user?.name}
                  </span>
                  <span style={{ fontSize:'0.68rem', color:'var(--gold)', textTransform:'capitalize', fontWeight:600 }}>
                    {user?.role?.replace('_',' ')}
                  </span>
                </div>
                <ChevronDown
                  size={12}
                  style={{ color:'var(--text-muted)', transition:'transform 0.2s',
                           transform: profileOpen ? 'rotate(180deg)' : 'rotate(0deg)', flexShrink:0 }}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    className="topbar-dropdown"
                    initial={{ opacity:0, y:8, scale:0.96 }}
                    animate={{ opacity:1, y:0, scale:1 }}
                    exit={{    opacity:0, y:6, scale:0.96 }}
                    transition={{ duration:0.15 }}
                  >
                    <div className="topbar-dropdown__header">
                      <p style={{ fontSize:'0.85rem', fontWeight:700, color:'var(--text)', margin:0 }}>{user?.name}</p>
                      <p style={{ fontSize:'0.72rem', color:'var(--gold)', textTransform:'capitalize', margin:'0.1rem 0 0', fontWeight:600 }}>
                        {user?.role?.replace('_',' ')}
                      </p>
                    </div>

                    <Link to="/profile" onClick={() => setProfileOpen(false)} className="topbar-dropdown__item">
                      <User size={14} /> {t('my_profile')}
                    </Link>

                    <button onClick={handleLogout} className="topbar-dropdown__item topbar-dropdown__item--danger">
                      <LogOut size={14} /> {t('sign_out')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="admin-page">
          <Outlet />
        </div>
      </div>

      <style>{`
        /* Sidebar user card */
        .sidebar-user {
          display:flex; align-items:center; gap:0.65rem;
          padding:0.9rem 1.4rem; border-bottom:1px solid var(--border);
          background:linear-gradient(135deg,rgba(212,175,55,0.04),transparent);
        }
        .sidebar-avatar {
          width:34px; height:34px; border-radius:50%;
          background:linear-gradient(135deg,var(--gold),var(--gold-dark));
          display:flex; align-items:center; justify-content:center;
          font-weight:700; font-size:0.85rem; color:#0f0e0c; flex-shrink:0;
          box-shadow:0 2px 8px rgba(184,136,42,0.28);
        }

        /* Topbar profile button */
        .topbar-profile-btn {
          display:flex; align-items:center; gap:0.5rem;
          background:var(--surface-2); border:1px solid var(--border);
          border-radius:var(--radius-sm); padding:0.32rem 0.7rem 0.32rem 0.36rem;
          cursor:pointer; transition:all var(--transition);
        }
        .topbar-profile-btn:hover {
          border-color:rgba(212,175,55,0.45);
          box-shadow:0 0 0 3px rgba(212,175,55,0.08);
        }
        .topbar-avatar {
          width:28px; height:28px; border-radius:50%;
          background:linear-gradient(135deg,var(--gold),var(--gold-dark));
          color:#0f0e0c; display:flex; align-items:center;
          justify-content:center; font-weight:700; font-size:0.76rem; flex-shrink:0;
        }

        /* Topbar dropdown */
        .topbar-dropdown {
          position:absolute; top:calc(100% + 8px); right:0;
          background:var(--surface); border:1px solid var(--border);
          border-radius:var(--radius); min-width:195px;
          box-shadow:var(--shadow-lg); z-index:200; overflow:hidden;
          backdrop-filter:blur(20px);
        }
        .topbar-dropdown__header {
          padding:0.8rem 1rem; border-bottom:1px solid var(--border);
          background:linear-gradient(135deg,rgba(212,175,55,0.05),transparent);
        }
        .topbar-dropdown__item {
          display:flex; align-items:center; gap:0.5rem;
          padding:0.6rem 1rem; color:var(--text-muted);
          font-size:0.86rem; text-decoration:none; transition:all 0.14s;
          border:none; background:none; cursor:pointer; width:100%; text-align:left;
          font-family:inherit; font-weight:500;
        }
        .topbar-dropdown__item:hover { background:var(--surface-2); color:var(--gold); }
        .topbar-dropdown__item--danger { color:var(--danger) !important; border-top:1px solid var(--border); }
        .topbar-dropdown__item--danger:hover { background:rgba(239,68,68,0.07); color:var(--danger) !important; }

        /* Responsive */
        .sidebar-toggle { display:none !important; }
        @media (max-width:768px) {
          .sidebar-toggle { display:flex !important; }
          .sidebar-close  { display:flex !important; }
          .sidebar        { position:fixed; z-index:100; }
        }
      `}</style>
    </div>
  );
}
