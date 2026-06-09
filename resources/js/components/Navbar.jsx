import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, BedDouble, Newspaper, Phone, Home,
  LogIn, LogOut, LayoutDashboard, User, Globe,
} from 'lucide-react';

export default function Navbar() {
  const [open, setOpen]         = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout, isStaff } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setOpen(false); }, [location]);

  const links = [
    { to: '/',        label: t('home'),    icon: <Home size={15} /> },
    { to: '/rooms',   label: t('rooms'),   icon: <BedDouble size={15} /> },
    { to: '/news',    label: t('news'),    icon: <Newspaper size={15} /> },
    { to: '/contact', label: t('contact'), icon: <Phone size={15} /> },
  ];

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">

        {/* Logo */}
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-icon">🏨</span>
          <span>
            <span className="gradient-text">Mango</span>
            <span className="navbar__logo-sub"> Executive Lodge</span>
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="navbar__links">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className={`navbar__link ${location.pathname === l.to ? 'active' : ''}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop actions */}
        <div className="navbar__actions">
          {/* Language Toggle */}
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}
            style={{ textTransform:'uppercase', fontWeight:700, fontSize:'0.77rem' }}
            title="Toggle Language"
          >
            <Globe size={14} /> {language}
          </button>

          {user ? (
            <div style={{ position:'relative' }} className="dropdown-parent">
              <button className="navbar__user-btn">
                <div className="navbar__avatar">{user.name.charAt(0).toUpperCase()}</div>
                <span className="navbar__username">{user.name}</span>
              </button>

              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <p className="dropdown-header__name">{user.name}</p>
                  <p className="dropdown-header__role">{user.role?.replace('_',' ')}</p>
                </div>

                {isStaff && (
                  <Link to="/admin" className="dropdown-item">
                    <LayoutDashboard size={14} /> {t('admin_dashboard')}
                  </Link>
                )}

                <Link to="/profile" className="dropdown-item">
                  <User size={14} /> {t('my_profile')}
                </Link>

                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="dropdown-item dropdown-item--danger"
                >
                  <LogOut size={14} /> {t('sign_out')}
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn size={14} /> {t('login')}
              </Link>
              <Link to="/book" className="btn btn-primary btn-sm">{t('book_now')}</Link>
            </>
          )}
        </div>

        {/* Hamburger */}
        <button className="navbar__toggle" onClick={() => setOpen(!open)} aria-label="menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="navbar__mobile"
            initial={{ opacity:0, y:-10 }}
            animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-10 }}
            transition={{ duration:0.16 }}
          >
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`navbar__mobile-link ${location.pathname === l.to ? 'active' : ''}`}
              >
                {l.icon} {l.label}
              </Link>
            ))}

            <div className="navbar__mobile-actions">
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}
                style={{ textTransform:'uppercase', fontWeight:700 }}
              >
                <Globe size={14} /> {language}
              </button>

              {user ? (
                <>
                  {isStaff && (
                    <Link to="/admin" className="btn btn-ghost w-full">
                      <LayoutDashboard size={15} /> {t('admin_panel')}
                    </Link>
                  )}
                  <Link to="/profile" className="btn btn-ghost w-full">
                    <User size={15} /> {t('my_profile')}
                  </Link>
                  <button
                    onClick={() => { logout(); navigate('/'); }}
                    className="btn btn-outline w-full"
                    style={{ color:'var(--danger)', borderColor:'var(--danger)' }}
                  >
                    <LogOut size={15} /> {t('sign_out')}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-ghost w-full">
                    <LogIn size={15} /> {t('login')}
                  </Link>
                  <Link to="/book" className="btn btn-primary w-full">{t('book_now')}</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        /* ── Base ── */
        .navbar {
          position:fixed; top:0; left:0; right:0; z-index:50;
          padding:1rem 0;
          transition:background 0.35s ease, padding 0.35s ease, box-shadow 0.35s ease;
        }
        .navbar--scrolled {
          background:var(--nav-scrolled);
          backdrop-filter:blur(24px) saturate(160%);
          -webkit-backdrop-filter:blur(24px) saturate(160%);
          padding:0.6rem 0;
          border-bottom:1px solid var(--border);
          box-shadow:0 4px 24px rgba(0,0,0,0.06);
        }

        /* ── Inner ── */
        .navbar__inner {
          display:flex; align-items:center;
          justify-content:space-between; gap:1.5rem;
        }

        /* ── Logo ── */
        .navbar__logo {
          display:flex; align-items:center; gap:0.5rem;
          font-family:'Playfair Display',serif; font-size:1.12rem;
          font-weight:700; color:var(--text); text-decoration:none; flex-shrink:0;
          transition:opacity var(--transition);
        }
        .navbar__logo:hover { opacity:0.85; }
        .navbar__logo-icon { font-size:1.25rem; }
        .navbar__logo-sub {
          color:var(--text-muted); font-size:0.78rem;
          font-family:'Plus Jakarta Sans',sans-serif; font-weight:400;
        }

        /* ── Links ── */
        .navbar__links { display:flex; list-style:none; gap:0.25rem; }
        .navbar__link {
          color:var(--text-muted); font-size:0.88rem; font-weight:600;
          text-decoration:none; transition:color 0.2s;
          padding:0.4rem 0.75rem; border-radius:8px;
        }
        .navbar__link:hover { color:var(--text); background:rgba(212,175,55,0.06); }
        .navbar__link.active { color:var(--gold); background:rgba(212,175,55,0.10); }

        /* ── Actions ── */
        .navbar__actions { display:flex; align-items:center; gap:0.5rem; }

        /* ── User button ── */
        .navbar__user-btn {
          display:flex; align-items:center; gap:0.45rem;
          background:var(--surface-2); border:1px solid var(--border);
          border-radius:var(--radius-sm); padding:0.28rem 0.7rem 0.28rem 0.36rem;
          cursor:pointer; transition:all var(--transition); color:var(--text);
        }
        .navbar__user-btn:hover { border-color:rgba(212,175,55,0.45); box-shadow:0 0 0 3px rgba(212,175,55,0.08); }
        .navbar__avatar {
          width:26px; height:26px; border-radius:50%;
          background:linear-gradient(135deg,var(--gold),var(--gold-dark));
          color:#0f0e0c; display:flex; align-items:center;
          justify-content:center; font-weight:700; font-size:0.75rem; flex-shrink:0;
        }
        .navbar__username {
          max-width:90px; overflow:hidden; text-overflow:ellipsis;
          white-space:nowrap; font-size:0.84rem; font-weight:600;
        }

        /* ── Hamburger ── */
        .navbar__toggle {
          display:none; background:none; color:var(--text);
          padding:0.3rem; border-radius:var(--radius-sm);
          transition:color var(--transition);
        }
        .navbar__toggle:hover { color:var(--gold); }

        /* ── Mobile ── */
        .navbar__mobile {
          background:var(--nav-scrolled);
          backdrop-filter:blur(28px) saturate(160%);
          -webkit-backdrop-filter:blur(28px) saturate(160%);
          border-bottom:1px solid var(--border);
          padding:0.75rem 1.5rem 1rem;
          display:flex; flex-direction:column; gap:0.2rem;
        }
        .navbar__mobile-link {
          display:flex; align-items:center; gap:0.55rem;
          padding:0.65rem 0.5rem; color:var(--text-muted); font-weight:600;
          text-decoration:none; border-bottom:1px solid var(--border-soft);
          transition:color var(--transition); font-size:0.92rem;
        }
        .navbar__mobile-link:last-of-type { border-bottom:none; }
        .navbar__mobile-link:hover, .navbar__mobile-link.active { color:var(--gold); }
        .navbar__mobile-actions {
          display:flex; flex-direction:column; gap:0.45rem; margin-top:0.75rem;
          padding-top:0.75rem; border-top:1px solid var(--border);
        }

        /* ── Dropdown ── */
        .dropdown-menu {
          position:absolute; top:calc(100% + 8px); right:0;
          background:var(--surface); border:1px solid var(--border);
          border-radius:var(--radius); min-width:185px;
          box-shadow:var(--shadow-lg); opacity:0; visibility:hidden;
          transform:translateY(6px);
          transition:opacity 0.18s ease,transform 0.18s ease,visibility 0.18s;
          overflow:hidden; z-index:200;
          backdrop-filter:blur(20px);
        }
        .dropdown-parent:hover .dropdown-menu { opacity:1; visibility:visible; transform:translateY(0); }
        .dropdown-header {
          padding:0.75rem 1rem; border-bottom:1px solid var(--border);
          background:linear-gradient(135deg,rgba(212,175,55,0.05),transparent);
        }
        .dropdown-header__name { font-size:0.84rem; font-weight:700; color:var(--text); margin:0; }
        .dropdown-header__role {
          font-size:0.70rem; color:var(--gold);
          text-transform:capitalize; margin:0.1rem 0 0; font-weight:600;
        }
        .dropdown-item {
          display:flex; align-items:center; gap:0.5rem;
          padding:0.58rem 1rem; color:var(--text-muted);
          font-size:0.85rem; text-decoration:none; font-weight:500;
          transition:all 0.15s; border:none; background:none;
          cursor:pointer; width:100%; text-align:left; font-family:inherit;
        }
        .dropdown-item:hover { background:var(--surface-2); color:var(--gold); }
        .dropdown-item--danger { color:var(--danger) !important; }
        .dropdown-item--danger:hover { background:rgba(239,68,68,0.07); color:var(--danger) !important; }

        @media (max-width:900px) {
          .navbar__links  { display:none; }
          .navbar__actions{ display:none; }
          .navbar__toggle { display:flex; }
        }
      `}</style>
    </nav>
  );
}
