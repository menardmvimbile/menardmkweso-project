import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Mail, Send, Loader } from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const SocialIcons = {
  instagram: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  ),
  twitter: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/>
    </svg>
  ),
};

const textContent = {
  en: {
    eyebrow: 'Get In Touch',
    title: 'Contact Us',
    subtitle: "We'd love to hear from you. Send us a message or reach out via our social channels.",
    our_location: 'Our Location',
    call_us: 'Call Us',
    email_us: 'Email Us',
    connect_with_us: 'Connect & Chat With Us',
    no_socials: 'No social media profiles configured.',
    send_message: 'Send Us a Message',
    field_name: 'Full Name',
    field_email: 'Email Address',
    field_subject: 'Subject',
    field_message: 'Your Message',
    btn_send: 'Send Message',
    btn_sending: 'Sending...',
    success_title: 'Message Sent Successfully!',
    success_desc: 'Thank you for contacting Lodge Executive Hotel. We will get back to you shortly.',
    btn_another: 'Send Another Message',
  },
  sw: {
    eyebrow: 'Wasiliana Nasi',
    title: 'Mawasiliano',
    subtitle: 'Tungependa kusikia kutoka kwako. Tutumie ujumbe au wasiliana nasi kupitia mitandao yetu.',
    our_location: 'Mahali Tulipo',
    call_us: 'Tupigie Simu',
    email_us: 'Tuandikie Barua Pepe',
    connect_with_us: 'Ungana & Chat Nasi',
    no_socials: 'Hakuna viungo vya mitandao ya kijamii vilivyowekwa.',
    send_message: 'Tutumie Ujumbe',
    field_name: 'Jina Kamili',
    field_email: 'Barua Pepe',
    field_subject: 'Mada',
    field_message: 'Ujumbe Wako',
    btn_send: 'Tuma Ujumbe',
    btn_sending: 'Inatuma...',
    success_title: 'Ujumbe Umetumwa!',
    success_desc: 'Asante kwa kuwasiliana na Lodge Executive Hotel. Tutakujibu haraka iwezekanavyo.',
    btn_another: 'Tuma Ujumbe Mwingine',
  }
};

export default function ContactPage() {
  const { language } = useLanguage();
  const tContent = textContent[language] || textContent.en;

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data)
  });

  const settings = settingsData || {};

  const socialLinks = [
    { key: 'instagram', url: settings.social_instagram, label: 'Instagram', color: '#E1306C' },
    { key: 'facebook',  url: settings.social_facebook,  label: 'Facebook',  color: '#1877F2' },
    { key: 'whatsapp',  url: settings.social_whatsapp,  label: 'WhatsApp',  color: '#25D366' },
    { key: 'twitter',   url: settings.social_twitter,   label: 'Twitter/X', color: '#1DA1F2' },
    { key: 'youtube',   url: settings.social_youtube,   label: 'YouTube',   color: '#FF0000' },
    { key: 'tiktok',    url: settings.social_tiktok,    label: 'TikTok',    color: '#010101' },
  ].filter(s => s.url && s.url.trim() !== '');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulating API call for sending public messages
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  const headerBg = settings.hero_bg_image
    ? `/storage/${settings.hero_bg_image}`
    : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80';

  return (
    <div style={{ minHeight: '80vh', paddingBottom: '4rem' }}>
      {/* Page Header */}
      <div className="contact-header">
        <div className="contact-header__bg" style={{ backgroundImage: `url('${headerBg}')` }} />
        <div className="contact-header__overlay" />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '4rem 1.5rem' }}>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            {tContent.eyebrow}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ fontFamily: 'Playfair Display,serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginTop: '0.5rem' }}>
            {tContent.title}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ color: 'var(--text-muted)', marginTop: '0.75rem', maxWidth: 520, margin: '0.75rem auto 0' }}>
            {tContent.subtitle}
          </motion.p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="contact-grid">
          {/* Info Column */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Contact Details Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div className="card info-card">
                <div className="info-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--gold)', letterSpacing: '0.08em', fontWeight: 700 }}>
                    {tContent.our_location}
                  </h3>
                  <p style={{ color: 'var(--text-light)', fontSize: '0.98rem', marginTop: '0.25rem' }}>
                    {settings.contact_address || '18 Kilole Rd/Barabara ya Kilole, Korogwe Mjini'}
                  </p>
                </div>
              </div>

              <div className="card info-card">
                <div className="info-icon">
                  <Phone size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--gold)', letterSpacing: '0.08em', fontWeight: 700 }}>
                    {tContent.call_us}
                  </h3>
                  <p style={{ color: 'var(--text-light)', fontSize: '0.98rem', marginTop: '0.25rem' }}>
                    {settings.contact_phone || '+255 719053894'}
                  </p>
                </div>
              </div>

              <div className="card info-card">
                <div className="info-icon">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--gold)', letterSpacing: '0.08em', fontWeight: 700 }}>
                    {tContent.email_us}
                  </h3>
                  <p style={{ color: 'var(--text-light)', fontSize: '0.98rem', marginTop: '0.25rem' }}>
                    {settings.contact_email || 'info@mangolodge.com'}
                  </p>
                </div>
              </div>
            </div>

            {/* Social Media Link Cards Section */}
            <div className="social-section">
              <h2 style={{ fontSize: '1.25rem', fontFamily: 'Playfair Display, serif', color: 'var(--text)', marginBottom: '1.2rem' }}>
                {tContent.connect_with_us}
              </h2>
              {socialLinks.length > 0 ? (
                <div className="social-links-grid">
                  {socialLinks.map((s) => (
                    <motion.a
                      key={s.key}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card social-link-card"
                      whileHover={{ scale: 1.03, y: -4 }}
                      style={{ '--brand-color': s.color }}
                    >
                      <span className="social-link-icon">{SocialIcons[s.key]}</span>
                      <span className="social-link-label">{s.label}</span>
                    </motion.a>
                  ))}
                </div>
              ) : (
                <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {tContent.no_socials}
                </p>
              )}
            </div>
          </motion.div>

          {/* Form Column */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <AnimatePresence mode="wait">
              {!success ? (
                <motion.div
                  key="contact-form"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="card form-card-wrapper"
                  style={{ padding: '2.5rem' }}
                >
                  <h2 style={{ fontSize: '1.5rem', fontFamily: 'Playfair Display, serif', color: 'var(--text)', marginBottom: '1.5rem' }}>
                    {tContent.send_message}
                  </h2>
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <div className="form-group">
                      <label className="form-label">{tContent.field_name}</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={form.name}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. John Doe"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{tContent.field_email}</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. john@example.com"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{tContent.field_subject}</label>
                      <input
                        type="text"
                        name="subject"
                        required
                        value={form.subject}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g. Inquiry about rooms"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">{tContent.field_message}</label>
                      <textarea
                        name="message"
                        required
                        value={form.message}
                        onChange={handleChange}
                        className="form-textarea"
                        placeholder="Write your message here..."
                      />
                    </div>
                    <button type="submit" disabled={submitting} className="btn btn-primary btn-lg" style={{ marginTop: '0.5rem', width: '100%' }}>
                      {submitting ? (
                        <>
                          <Loader size={18} className="spin" /> {tContent.btn_sending}
                        </>
                      ) : (
                        <>
                          <Send size={18} /> {tContent.btn_send}
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="card success-card-wrapper"
                  style={{ padding: '3rem', textAlign: 'center' }}
                >
                  <div className="success-icon-wrapper">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: '1.6rem', fontFamily: 'Playfair Display, serif', color: 'var(--gold)', marginTop: '1.5rem', marginBottom: '0.75rem' }}>
                    {tContent.success_title}
                  </h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '1.02rem', lineHeight: '1.7', marginBottom: '2rem' }}>
                    {tContent.success_desc}
                  </p>
                  <button onClick={() => setSuccess(false)} className="btn btn-outline" style={{ margin: '0 auto' }}>
                    {tContent.btn_another}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <style>{`
        .contact-header { position: relative; overflow: hidden; }
        .contact-header__bg { position: absolute; inset: 0; background-size: cover; background-position: center; }
        .contact-header__overlay { position: absolute; inset: 0; background: rgba(10, 9, 7, 0.45); }
        
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 3.5rem;
          align-items: start;
        }

        .info-card {
          display: flex;
          align-items: center;
          gap: 1.2rem;
          padding: 1.5rem;
          background: var(--surface);
          border: 1px solid var(--border);
        }

        .info-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: var(--radius-sm);
          background: rgba(184, 136, 42, 0.1);
          color: var(--gold);
          flex-shrink: 0;
        }

        .social-links-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }

        .social-link-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 1.25rem 0.75rem;
          text-align: center;
          cursor: pointer;
          background: var(--surface);
          border: 1px solid var(--border);
          transition: all var(--transition);
        }

        .social-link-card:hover {
          border-color: var(--brand-color, var(--gold)) !important;
          color: var(--brand-color, var(--gold)) !important;
          background: rgba(201, 168, 76, 0.04) !important;
          box-shadow: 0 4px 18px rgba(184, 136, 42, 0.08) !important;
        }

        .social-link-icon {
          color: var(--text-muted);
          transition: color var(--transition);
        }

        .social-link-card:hover .social-link-icon {
          color: var(--brand-color, var(--gold));
        }

        .social-link-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text);
          transition: color var(--transition);
        }

        .social-link-card:hover .social-link-label {
          color: var(--brand-color, var(--gold));
        }

        .form-card-wrapper {
          border: 1px solid var(--border);
        }

        .success-card-wrapper {
          border: 1px solid var(--gold);
          background: var(--surface-2);
          box-shadow: var(--shadow-gold);
        }

        .success-icon-wrapper {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
          margin: 0 auto;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 900px) {
          .contact-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
}
