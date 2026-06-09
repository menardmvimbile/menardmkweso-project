import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Loader, Upload, Save, Share2 } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { isSuperAdmin } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef(null);
  const aboutUsFileRef = useRef(null);
  const roomsBgFileRef = useRef(null);
  const newsBgFileRef  = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [aboutUsPreviewUrl, setAboutUsPreviewUrl] = useState(null);
  const [aboutUsSelectedFile, setAboutUsSelectedFile] = useState(null);
  const [roomsBgPreviewUrl, setRoomsBgPreviewUrl] = useState(null);
  const [roomsBgSelectedFile, setRoomsBgSelectedFile] = useState(null);
  const [newsBgPreviewUrl, setNewsBgPreviewUrl] = useState(null);
  const [newsBgSelectedFile, setNewsBgSelectedFile] = useState(null);
  const [promoVideoPreviewUrl, setPromoVideoPreviewUrl] = useState(null);
  const [promoVideoSelectedFile, setPromoVideoSelectedFile] = useState(null);
  const promoVideoFileRef = useRef(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      contact_address: '',
      contact_phone: '',
      contact_email: '',
      about_us_title: '',
      about_us_description: '',
      website_maintenance_mode: false,
      website_maintenance_message: '',
      social_instagram: '',
      social_facebook: '',
      social_whatsapp: '',
      social_twitter: '',
      social_youtube: '',
      social_tiktok: '',
      rooms_page_eyebrow: '',
      rooms_page_title: '',
      rooms_page_subtitle: '',
      news_page_eyebrow: '',
      news_page_title: '',
      news_page_subtitle: '',
      booking_page_title: '',
      booking_page_subtitle: '',
    }
  });

  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data),
  });

  useEffect(() => {
    if (settingsData) {
      reset({
        contact_address: settingsData.contact_address || '18 Kilole Rd/Barabara ya Kilole, Korogwe Mjini',
        contact_phone:   settingsData.contact_phone   || '+255 719053894',
        contact_email:   settingsData.contact_email   || 'info@mangolodge.com',
        about_us_title:  settingsData.about_us_title  || 'A Legacy of Exceptional Hospitality',
        about_us_description: settingsData.about_us_description || 'For over 15 years, Mango Lodge Executive H has been redefining the standards of luxury accommodation. Our commitment to excellence ensures every guest experiences unparalleled comfort and personalized service.\n\nFrom our beautifully appointed rooms to world-class dining, every aspect of your stay is crafted to perfection. Our dedicated team is available around the clock to make your stay truly memorable.',
        website_maintenance_mode: settingsData.website_maintenance_mode === 'active',
        website_maintenance_message: settingsData.website_maintenance_message || '',
        social_instagram: settingsData.social_instagram || '',
        social_facebook:  settingsData.social_facebook  || '',
        social_whatsapp:  settingsData.social_whatsapp  || '',
        social_twitter:   settingsData.social_twitter   || '',
        social_youtube:   settingsData.social_youtube   || '',
        social_tiktok:    settingsData.social_tiktok    || '',
        rooms_page_eyebrow:  settingsData.rooms_page_eyebrow  || '',
        rooms_page_title:    settingsData.rooms_page_title    || '',
        rooms_page_subtitle: settingsData.rooms_page_subtitle || '',
        news_page_eyebrow:   settingsData.news_page_eyebrow   || '',
        news_page_title:     settingsData.news_page_title     || '',
        news_page_subtitle:  settingsData.news_page_subtitle  || '',
        booking_page_title:    settingsData.booking_page_title    || '',
        booking_page_subtitle: settingsData.booking_page_subtitle || '',
      });
      if (settingsData.hero_bg_image) {
        setPreviewUrl(`/storage/${settingsData.hero_bg_image}`);
      }
      if (settingsData.about_us_image) {
        setAboutUsPreviewUrl(`/storage/${settingsData.about_us_image}`);
      }
      if (settingsData.rooms_section_bg_image) {
        setRoomsBgPreviewUrl(`/storage/${settingsData.rooms_section_bg_image}`);
      }
      if (settingsData.news_section_bg_image) {
        setNewsBgPreviewUrl(`/storage/${settingsData.news_section_bg_image}`);
      }
      if (settingsData.promo_video) {
        setPromoVideoPreviewUrl(`/storage/${settingsData.promo_video}`);
      }
    }
  }, [settingsData, reset]);

  const saveMutation = useMutation({
    mutationFn: (formData) => api.post('/settings', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
    onSuccess: () => {
      toast.success('Settings updated successfully!');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['settings'] });
      qc.refetchQueries({ queryKey: ['settings'] });
      setSelectedFile(null);
      setAboutUsSelectedFile(null);
      setRoomsBgSelectedFile(null);
      setNewsBgSelectedFile(null);
      setPromoVideoSelectedFile(null);
    },
    onError: () => toast.error('Failed to update settings.')
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAboutUsFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAboutUsSelectedFile(file);
      setAboutUsPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRoomsBgFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setRoomsBgSelectedFile(file);
      setRoomsBgPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleNewsBgFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewsBgSelectedFile(file);
      setNewsBgPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handlePromoVideoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPromoVideoSelectedFile(file);
      setPromoVideoPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit = (data) => {
    const fd = new FormData();
    fd.append('contact_address', data.contact_address);
    fd.append('contact_phone',   data.contact_phone);
    fd.append('contact_email',   data.contact_email);
    fd.append('about_us_title',  data.about_us_title);
    fd.append('about_us_description', data.about_us_description);
    if (isSuperAdmin) {
      fd.append('website_maintenance_mode', data.website_maintenance_mode ? 'active' : 'inactive');
      fd.append('website_maintenance_message', data.website_maintenance_message || '');
    }
    fd.append('social_instagram', data.social_instagram || '');
    fd.append('social_facebook',  data.social_facebook  || '');
    fd.append('social_whatsapp',  data.social_whatsapp  || '');
    fd.append('social_twitter',   data.social_twitter   || '');
    fd.append('social_youtube',   data.social_youtube   || '');
    fd.append('social_tiktok',    data.social_tiktok    || '');
    fd.append('rooms_page_eyebrow',  data.rooms_page_eyebrow  || '');
    fd.append('rooms_page_title',    data.rooms_page_title    || '');
    fd.append('rooms_page_subtitle', data.rooms_page_subtitle || '');
    fd.append('news_page_eyebrow',   data.news_page_eyebrow   || '');
    fd.append('news_page_title',     data.news_page_title     || '');
    fd.append('news_page_subtitle',  data.news_page_subtitle  || '');
    fd.append('booking_page_title',    data.booking_page_title    || '');
    fd.append('booking_page_subtitle', data.booking_page_subtitle || '');
    if (selectedFile)        fd.append('hero_bg_image',          selectedFile);
    if (aboutUsSelectedFile) fd.append('about_us_image',         aboutUsSelectedFile);
    if (roomsBgSelectedFile) fd.append('rooms_section_bg_image', roomsBgSelectedFile);
    if (newsBgSelectedFile)  fd.append('news_section_bg_image',  newsBgSelectedFile);
    if (promoVideoSelectedFile) fd.append('promo_video',         promoVideoSelectedFile);
    saveMutation.mutate(fd);
  };

  if (isLoading) return <div style={{ padding: '2rem', textAlign: 'center' }}><Loader className="spin" size={32} /></div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.8rem' }}>Site Settings</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Update home page information and contact details</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: '2rem', maxWidth: '800px' }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Website Monitonization Switch */}
          {isSuperAdmin && (
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '0.35rem', color: 'var(--gold)' }}>Website Monitonization Switch (On/Off)</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Switch off or switch on the public facing website. When switched off, public visitors will see a scheduled maintenance screen. Only staff and administrators can access the system.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input 
                    type="checkbox" 
                    {...register('website_maintenance_mode')} 
                    style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--gold)', cursor: 'pointer' }} 
                  />
                  <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)' }}>
                    Switch Off Website (Enable Maintenance Mode)
                  </span>
                </label>
              </div>

              <div style={{ marginTop: '1.25rem' }}>
                <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block', fontWeight: 600, fontSize: '0.88rem' }}>
                  Custom Maintenance Message for Visitors
                </label>
                <textarea 
                  {...register('website_maintenance_message')} 
                  className="form-input" 
                  rows="3" 
                  placeholder="e.g. We are performing regular upgrades on our reservation systems. We expect to be online again shortly. Thank you for your patience."
                  style={{ width: '100%', resize: 'vertical' }}
                />
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                  This notice will be rendered live on the public landing screen for guests when the website is switched off.
                </p>
              </div>
            </div>
          )}

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--gold)' }}>Home Page Banner</h2>
            <div className="form-group">
              <label className="form-label">Background Image</label>
              
              <div 
                className="upload-area" 
                onClick={() => fileRef.current?.click()}
                style={{ 
                  position: 'relative', 
                  height: '240px', 
                  borderRadius: 'var(--radius)', 
                  border: '2px dashed var(--border)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(201,168,76,0.02)'
                }}
              >
                {previewUrl ? (
                  <>
                    <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="upload-overlay">
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <Upload size={24} style={{ margin: '0 auto 0.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Change Image</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Upload size={32} color="var(--gold)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Click to upload banner image</p>
                    <p style={{ fontSize: '0.8rem' }}>Recommended size: 1920x1080px</p>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
              </div>
            </div>
          </div>

          {/* ── Promotional Video ── */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--gold)' }}>Promotional Video</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Upload a promotional video to be displayed on the home page. Max size: 50MB.</p>
            <div className="form-group">
              <label className="form-label">Video File</label>
              
              <div 
                className="upload-area" 
                onClick={() => promoVideoFileRef.current?.click()}
                style={{ 
                  position: 'relative', 
                  height: '240px', 
                  borderRadius: 'var(--radius)', 
                  border: '2px dashed var(--border)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(201,168,76,0.02)'
                }}
              >
                {promoVideoPreviewUrl ? (
                  <>
                    <video src={promoVideoPreviewUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} controls={false} autoPlay loop muted playsInline />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="upload-overlay">
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <Upload size={24} style={{ margin: '0 auto 0.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Change Video</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Upload size={32} color="var(--gold)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Click to upload promotional video</p>
                    <p style={{ fontSize: '0.8rem' }}>Supported formats: MP4, WebM. Max 50MB.</p>
                  </div>
                )}
                <input ref={promoVideoFileRef} type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" style={{ display: 'none' }} onChange={handlePromoVideoFileChange} />
              </div>
            </div>
          </div>

          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--gold)' }}>About Us Section</h2>
            
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Section Title</label>
              <input {...register('about_us_title', { required: 'Title is required' })} className="form-input" placeholder="e.g. A Legacy of Exceptional Hospitality" />
              {errors.about_us_title && <span className="form-error">{errors.about_us_title.message}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Description</label>
              <textarea {...register('about_us_description', { required: 'Description is required' })} className="form-input" rows="5" placeholder="Enter about us details..."></textarea>
              {errors.about_us_description && <span className="form-error">{errors.about_us_description.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">About Us Image</label>
              
              <div 
                className="upload-area" 
                onClick={() => aboutUsFileRef.current?.click()}
                style={{ 
                  position: 'relative', 
                  height: '240px', 
                  borderRadius: 'var(--radius)', 
                  border: '2px dashed var(--border)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(201,168,76,0.02)'
                }}
              >
                {aboutUsPreviewUrl ? (
                  <>
                    <img src={aboutUsPreviewUrl} alt="About Us Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="upload-overlay">
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <Upload size={24} style={{ margin: '0 auto 0.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Change Image</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Upload size={32} color="var(--gold)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Click to upload about us image</p>
                    <p style={{ fontSize: '0.8rem' }}>Recommended size: 800x600px</p>
                  </div>
                )}
                <input ref={aboutUsFileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAboutUsFileChange} />
              </div>
            </div>
          </div>

          {/* ── Rooms Section Background ── */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '0.35rem', color: 'var(--gold)' }}>Rooms Section Background</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Background image shown behind the "Featured Rooms" section on the home page.</p>
            <div className="form-group">
              <label className="form-label">Background Image</label>
              <div
                className="upload-area"
                onClick={() => roomsBgFileRef.current?.click()}
                style={{
                  position: 'relative', height: '200px',
                  borderRadius: 'var(--radius)', border: '2px dashed var(--border)',
                  overflow: 'hidden', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(201,168,76,0.02)'
                }}
              >
                {roomsBgPreviewUrl ? (
                  <>
                    <img src={roomsBgPreviewUrl} alt="Rooms BG Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="upload-overlay">
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <Upload size={24} style={{ margin: '0 auto 0.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Change Image</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Upload size={32} color="var(--gold)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Click to upload rooms section background</p>
                    <p style={{ fontSize: '0.8rem' }}>Recommended: 1920×600px or wider</p>
                  </div>
                )}
                <input ref={roomsBgFileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleRoomsBgFileChange} />
              </div>
            </div>
          </div>

          {/* ── News Section Background ── */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '0.35rem', color: 'var(--gold)' }}>News Section Background</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Background image shown behind the "Latest News" section on the home page.</p>
            <div className="form-group">
              <label className="form-label">Background Image</label>
              <div
                className="upload-area"
                onClick={() => newsBgFileRef.current?.click()}
                style={{
                  position: 'relative', height: '200px',
                  borderRadius: 'var(--radius)', border: '2px dashed var(--border)',
                  overflow: 'hidden', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(201,168,76,0.02)'
                }}
              >
                {newsBgPreviewUrl ? (
                  <>
                    <img src={newsBgPreviewUrl} alt="News BG Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s' }} className="upload-overlay">
                      <div style={{ textAlign: 'center', color: 'white' }}>
                        <Upload size={24} style={{ margin: '0 auto 0.5rem' }} />
                        <span style={{ fontWeight: 600 }}>Change Image</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Upload size={32} color="var(--gold)" style={{ margin: '0 auto 1rem' }} />
                    <p style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Click to upload news section background</p>
                    <p style={{ fontSize: '0.8rem' }}>Recommended: 1920×600px or wider</p>
                  </div>
                )}
                <input ref={newsBgFileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleNewsBgFileChange} />
              </div>
            </div>
          </div>

          {/* ── Page Content ── */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '0.35rem', color: 'var(--gold)' }}>
              📄 Page Content
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Customize the hero text shown at the top of each public page. Leave blank to use the default text.
            </p>

            {/* Rooms Page */}
            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(201,168,76,0.04)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                🛏️ Rooms Page
              </h3>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Eyebrow Text <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(small label above title)</span></label>
                <input {...register('rooms_page_eyebrow')} className="form-input" placeholder="e.g. Our Accommodations" />
              </div>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Page Title</label>
                <input {...register('rooms_page_title')} className="form-input" placeholder="e.g. Browse Our Rooms" />
              </div>
              <div className="form-group">
                <label className="form-label">Subtitle / Description</label>
                <input {...register('rooms_page_subtitle')} className="form-input" placeholder="e.g. Find the perfect room for your stay." />
              </div>
            </div>

            {/* News Page */}
            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(201,168,76,0.04)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                📰 News Page
              </h3>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Eyebrow Text</label>
                <input {...register('news_page_eyebrow')} className="form-input" placeholder="e.g. Stay Informed" />
              </div>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Page Title</label>
                <input {...register('news_page_title')} className="form-input" placeholder="e.g. Hotel News & Updates" />
              </div>
              <div className="form-group">
                <label className="form-label">Subtitle / Description</label>
                <input {...register('news_page_subtitle')} className="form-input" placeholder="e.g. Catch up on the latest news and events." />
              </div>
            </div>

            {/* Booking Page */}
            <div style={{ padding: '1rem', background: 'rgba(201,168,76,0.04)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                📅 Booking Page
              </h3>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <label className="form-label">Page Title</label>
                <input {...register('booking_page_title')} className="form-input" placeholder="e.g. Reserve Your Room" />
              </div>
              <div className="form-group">
                <label className="form-label">Subtitle / Description</label>
                <input {...register('booking_page_subtitle')} className="form-input" placeholder="e.g. Complete the form below to submit your booking request." />
              </div>
            </div>
          </div>

          {/* ── Social Media Links ── */}
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '0.35rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Share2 size={18} /> Social Media Links
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Add your social media profile URLs. Leave a field empty to hide that platform from the website.
            </p>

            {[
              { key: 'social_instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourpage', emoji: '📸' },
              { key: 'social_facebook',  label: 'Facebook',  placeholder: 'https://facebook.com/yourpage', emoji: '📘' },
              { key: 'social_whatsapp',  label: 'WhatsApp',  placeholder: 'https://wa.me/255719053894',    emoji: '💬' },
              { key: 'social_twitter',   label: 'Twitter / X', placeholder: 'https://x.com/yourpage',     emoji: '🐦' },
              { key: 'social_youtube',   label: 'YouTube',   placeholder: 'https://youtube.com/@yourpage', emoji: '▶️' },
              { key: 'social_tiktok',    label: 'TikTok',    placeholder: 'https://tiktok.com/@yourpage',  emoji: '🎵' },
            ].map(({ key, label, placeholder, emoji }) => (
              <div key={key} className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>{emoji}</span> {label}
                </label>
                <input
                  {...register(key)}
                  className="form-input"
                  type="url"
                  placeholder={placeholder}
                />
              </div>
            ))}
          </div>

          {/* ── Contact Information ── */}
          <div>
            <h2 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--gold)' }}>Contact Information</h2>
            
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Physical Address</label>
              <input {...register('contact_address', { required: 'Address is required' })} className="form-input" placeholder="e.g. 18 Kilole Rd, Korogwe" />
              {errors.contact_address && <span className="form-error">{errors.contact_address.message}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input {...register('contact_phone', { required: 'Phone is required' })} className="form-input" placeholder="e.g. +255 719053894" />
                {errors.contact_phone && <span className="form-error">{errors.contact_phone.message}</span>}
              </div>
              
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input {...register('contact_email', { 
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' }
                })} className="form-input" placeholder="e.g. info@mangolodge.com" />
                {errors.contact_email && <span className="form-error">{errors.contact_email.message}</span>}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <><Loader className="spin" size={16} /> Saving...</> : <><Save size={16} /> Save Settings</>}
            </button>
          </div>
        </form>
      </motion.div>

      <style>{`
        .upload-area:hover .upload-overlay { opacity: 1 !important; }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
