import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BedDouble, Newspaper, Phone, Mail, MapPin, Users } from 'lucide-react';
import api from '../api/axios';

// Inline SVG brand icons (lucide doesn't include brand logos)
const SocialIcons = {
  instagram: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/>
    </svg>
  ),
};

export default function Footer() {
  const [visitorCount, setVisitorCount] = useState(null);

  const { data: settingsData } = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data.data) });
  const settings = settingsData || {};

  // Build active social links from settings
  const socialLinks = [
    { key: 'instagram', url: settings.social_instagram, label: 'Instagram' },
    { key: 'facebook',  url: settings.social_facebook,  label: 'Facebook'  },
    { key: 'whatsapp',  url: settings.social_whatsapp,  label: 'WhatsApp'  },
    { key: 'twitter',   url: settings.social_twitter,   label: 'Twitter/X' },
    { key: 'youtube',   url: settings.social_youtube,   label: 'YouTube'   },
    { key: 'tiktok',    url: settings.social_tiktok,    label: 'TikTok'    },
  ].filter(s => s.url && s.url.trim() !== '');

  useEffect(() => {
    const trackVisitor = async () => {
      try {
        if (!sessionStorage.getItem('hasVisited')) {
          const { data } = await api.post('/visitors/increment');
          setVisitorCount(data.count);
          sessionStorage.setItem('hasVisited', 'true');
        } else {
          const { data } = await api.get('/visitors/count');
          setVisitorCount(data.count);
        }
      } catch (err) {
        // fail silently if backend is unreachable
      }
    };
    trackVisitor();
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <h3 className="footer__logo">
              <span className="gradient-text">Lodge</span> Executive Hotel
            </h3>
            <p className="footer__tagline">
              Where luxury meets comfort. Experience the finest hospitality in the heart of the city.
            </p>
            {/* Dynamic social icons */}
            {socialLinks.length > 0 ? (
              <div className="footer__socials">
                {socialLinks.map(s => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                  >
                    {SocialIcons[s.key]}
                  </a>
                ))}
              </div>
            ) : (
              <div className="footer__socials">
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No social links configured
                </span>
              </div>
            )}
          </div>{/* end footer__brand */}

          {/* Quick Links */}
          <div>
            <h4 className="footer__heading">Quick Links</h4>
            <ul className="footer__links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/rooms">Our Rooms</Link></li>
              <li><Link to="/book">Book a Room</Link></li>
              <li><Link to="/news">Hotel News</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Room Types */}
          <div>
            <h4 className="footer__heading">Room Types</h4>
            <ul className="footer__links">
              <li><Link to="/rooms">Standard Room</Link></li>
              <li><Link to="/rooms">Deluxe Room</Link></li>
              <li><Link to="/rooms">Executive Suite</Link></li>
              <li><Link to="/rooms">Presidential Suite</Link></li>
              <li><Link to="/rooms">Family Room</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="footer__heading">Contact Us/Wasiliana Nasi</h4>
            <ul className="footer__contact">
              <li><MapPin size={15} /> {settings.contact_address || '18 Kilole Rd/Barabara ya Kilole , Korogwe Mjini'}</li>
              <li><Phone size={15} /> {settings.contact_phone || '+255 719053894'}</li>
              <li><Mail size={15} /> {settings.contact_email || 'info@mangolodge.com'}</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Mango Lodge Executive Hotel. All rights reserved.</p>
          {visitorCount !== null && (
            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', color:'var(--gold)', fontSize:'0.9rem', fontWeight:600 }} title="Total Website Visitors">
              <Users size={16} /> <span>{visitorCount.toLocaleString()} Visitors</span>
            </div>
          )}
          <p>Developed by Mvimbile@0719053894</p>
        </div>
      </div>

      <style>{`
        .footer {
          background: var(--deep);
          border-top: 1px solid var(--border);
          padding: 4rem 0 2rem;
          margin-top: auto;
        }
        .footer__grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1.4fr;
          gap: 3rem;
        }
        .footer__logo {
          font-family: 'Playfair Display', serif;
          font-size: 1.4rem;
          margin-bottom: 0.75rem;
        }
        .footer__tagline {
          color: var(--text-muted);
          font-size: 0.9rem;
          line-height: 1.7;
          margin-bottom: 1.25rem;
        }
        .footer__socials { display: flex; gap: 0.75rem; }
        .footer__socials a {
          display: flex; align-items: center; justify-content: center;
          width: 36px; height: 36px;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          transition: all var(--transition);
        }
        .footer__socials a:hover { border-color: var(--gold); color: var(--gold); background: rgba(201,168,76,0.08); }
        .footer__heading {
          font-family: 'Inter', sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 1.25rem;
        }
        .footer__links { list-style: none; display: flex; flex-direction: column; gap: 0.6rem; }
        .footer__links a { color: var(--text-muted); font-size: 0.92rem; transition: color var(--transition); }
        .footer__links a:hover { color: var(--gold); }
        .footer__contact { list-style: none; display: flex; flex-direction: column; gap: 0.75rem; }
        .footer__contact li { display: flex; align-items: flex-start; gap: 0.6rem; color: var(--text-muted); font-size: 0.92rem; }
        .footer__contact li svg { flex-shrink: 0; margin-top: 3px; color: var(--gold); }
        .footer__bottom {
          margin-top: 3rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .footer__bottom p { color: var(--text-muted); font-size: 0.85rem; }
        @media (max-width: 900px) {
          .footer__grid { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 600px) {
          .footer__grid { grid-template-columns: 1fr; gap: 2rem; }
          .footer__bottom { flex-direction: column; text-align: center; }
        }
      `}</style>
    </footer>
  );
}
