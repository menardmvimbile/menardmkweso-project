import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import ImageGallery from 'react-image-gallery';
import 'react-image-gallery/styles/image-gallery.css';
import { ArrowLeft, Users, DollarSign, BedDouble, CheckCircle } from 'lucide-react';
import api from '../api/axios';

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['room', id],
    queryFn: () => api.get(`/rooms/${id}`).then(r => r.data.data),
  });

  if (isLoading) return (
    <div style={{ minHeight:'60vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div className="spinner" />
    </div>
  );

  if (error || !data) return (
    <div style={{ textAlign:'center', padding:'4rem', minHeight:'60vh' }}>
      <h2>Room not found</h2>
      <Link to="/rooms" className="btn btn-primary" style={{ marginTop:'1rem' }}>Back to Rooms</Link>
    </div>
  );

  const images = (data.images || []).map(img => ({
    original: `/storage/${img.image_path}`,
    thumbnail: `/storage/${img.image_path}`,
    originalAlt: data.name,
  }));

  if (!images.length) {
    images.push({ original:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900&q=80', thumbnail:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&q=80' });
  }

  const amenitiesList = ['King-size bed','Air conditioning','Flat-screen TV','Mini bar','Room service','Free WiFi','En-suite bathroom','Daily housekeeping'];

  return (
    <div style={{ minHeight:'80vh' }}>
      <div className="container section">
        <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm" style={{ marginBottom:'1.5rem' }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="room-detail-grid">
          {/* Gallery */}
          <motion.div initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5 }}>
            <div style={{ borderRadius:'var(--radius)', overflow:'hidden', border:'1px solid var(--border)' }}>
              <ImageGallery
                items={images}
                showPlayButton={false}
                showFullscreenButton={true}
                showBullets={images.length > 1}
                lazyLoad={true}
              />
            </div>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.5, delay:0.1 }}>
            <p style={{ fontSize:'0.78rem', color:'var(--gold)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.1em' }}>{data.type}</p>
            <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.6rem,3vw,2.4rem)', marginTop:'0.3rem', lineHeight:1.2 }}>{data.name}</h1>

            <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginTop:'1rem', flexWrap:'wrap' }}>
              <span className={`badge ${data.status==='available'?'badge-success': data.status==='maintenance'?'badge-warning':'badge-danger'}`}>
                {data.status === 'available' ? 'Available' : data.status === 'maintenance' ? 'Under Maintenance' : 'Booked & Fully Occupied'}
              </span>
              <span style={{ display:'flex', alignItems:'center', gap:'0.4rem', color:'var(--text-muted)', fontSize:'0.9rem' }}>
                <Users size={15} /> Up to {data.capacity} guests
              </span>
            </div>

            {data.status === 'booked' && (
              <div style={{
                padding: '1rem 1.25rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: 'var(--danger)',
                marginTop: '1.25rem',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem'
              }}>
                <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                <span><strong>Notice:</strong> This room has been fully booked and confirmed by accounting. It is currently occupied and unavailable for booking.</span>
              </div>
            )}

            <div className="gold-divider" style={{ margin:'1.25rem 0', marginLeft:0 }} />

            <p style={{ color:'var(--text-muted)', lineHeight:1.8, fontSize:'0.97rem' }}>{data.description}</p>

            {data.bookings && data.bookings.length > 0 && (
              <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                <h4 style={{ fontFamily: 'Playfair Display,serif', fontSize: '0.95rem', color: 'var(--gold)', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  📅 Confirmed Occupancy Dates
                </h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {data.bookings.map(b => (
                    <li key={b.id} style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border)', paddingBottom: '0.3rem' }}>
                      <span>🔒 Occupied & Confirmed</span>
                      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{b.check_in} to {b.check_out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Price */}
            <div className="card" style={{ padding:'1.25rem', marginTop:'1.5rem', background:'var(--surface-2)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <p style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Starting from</p>
                  <div style={{ display:'flex', alignItems:'baseline', gap:'0.3rem' }}>
                    <span style={{ fontFamily:'Playfair Display,serif', fontSize:'2rem', fontWeight:700, color:'var(--gold)' }}>Tsh{data.price_per_night}</span>
                    <span style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>/night</span>
                  </div>
                </div>
                {data.status === 'available' ? (
                  <Link to={`/book/${data.id}`} className="btn btn-primary btn-lg">Book Now</Link>
                ) : (
                  <button className="btn btn-ghost btn-lg" style={{ cursor:'not-allowed', color:'var(--danger)', borderColor:'var(--danger)', opacity:0.85 }} disabled>
                    Fully Occupied
                  </button>
                )}
              </div>
            </div>

            {/* Amenities */}
            <div style={{ marginTop:'1.5rem' }}>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem', marginBottom:'1rem' }}>Room Amenities</h3>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.5rem' }}>
                {amenitiesList.map(a => (
                  <div key={a} style={{ display:'flex', alignItems:'center', gap:'0.5rem', fontSize:'0.88rem', color:'var(--text-muted)' }}>
                    <CheckCircle size={14} style={{ color:'var(--gold)', flexShrink:0 }} /> {a}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .room-detail-grid { display:grid; grid-template-columns:1.2fr 1fr; gap:3rem; align-items:start; }
        @media(max-width:900px){ .room-detail-grid{ grid-template-columns:1fr; } }
      `}</style>
    </div>
  );
}
