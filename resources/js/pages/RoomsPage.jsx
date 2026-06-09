import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const fadeUp = { hidden:{opacity:0,y:24}, show:{opacity:1,y:0} };
const stagger = { show:{ transition:{ staggerChildren:0.08 } } };

const ROOM_TYPES = ['All','Standard','Deluxe','Suite','Executive Suite','Presidential Suite','Family'];

export default function RoomsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [maxPrice, setMaxPrice] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => api.get('/rooms').then(r => r.data),
  });

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data),
  });

  const settings = settingsData || {};
  const roomsBg = settings.rooms_section_bg_image
    ? `/storage/${settings.rooms_section_bg_image}`
    : 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=80';

  const rooms = (data?.data || []).filter(room => {
    const matchSearch = room.name.toLowerCase().includes(search.toLowerCase());
    const matchType   = type === 'All' || room.type === type;
    const matchPrice  = !maxPrice || room.price_per_night <= Number(maxPrice);
    return matchSearch && matchType && matchPrice;
  });

  return (
    <div style={{ minHeight:'80vh' }}>
      {/* Header */}
      <div className="rooms-header">
        <div className="rooms-header__bg" style={{ backgroundImage: `url('${roomsBg}')` }} />
        <div className="rooms-header__overlay" />
        <div className="container" style={{ position:'relative', zIndex:1, textAlign:'center', padding:'4rem 1.5rem' }}>
          <motion.p initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} style={{ fontSize:'0.8rem', color:'var(--gold)', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>
            {settings.rooms_page_eyebrow || 'Our Accommodations'}
          </motion.p>
          <motion.h1 initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}} style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(2rem,5vw,3.5rem)', marginTop:'0.5rem' }}>
            {settings.rooms_page_title || <>Browse Our <span className="gradient-text">Rooms</span></>}
          </motion.h1>
          <motion.p initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} style={{ color:'var(--text-muted)', marginTop:'0.75rem', maxWidth:520, margin:'0.75rem auto 0' }}>
            {settings.rooms_page_subtitle || 'Find the perfect room for your stay. From cozy standards to presidential suites.'}
          </motion.p>
        </div>
      </div>

      <div className="container section">
        {/* Filters */}
        <div className="rooms-filters">
          <div className="form-group" style={{ flex:2 }}>
            <div style={{ position:'relative' }}>
              <Search size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft:'2.5rem' }}
                placeholder="Search rooms..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group" style={{ flex:1.5 }}>
            <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
              {ROOM_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ flex:1 }}>
            <input
              className="form-input"
              placeholder="Max price/night (Tsh)"
              type="number"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
            />
          </div>
          <button className="btn btn-ghost" onClick={() => { setSearch(''); setType('All'); setMaxPrice(''); }}>
            <Filter size={16} /> Clear
          </button>
        </div>

        {/* Count */}
        <p style={{ color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'1.5rem' }}>
          Showing <strong style={{ color:'var(--gold)' }}>{rooms.length}</strong> room{rooms.length !== 1 ? 's' : ''}
        </p>

        {/* Grid */}
        {isLoading ? (
          <div className="grid-3">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="card" style={{ height:'380px', background:'var(--surface)', animation:'pulse 1.5s ease infinite' }} />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div style={{ textAlign:'center', padding:'4rem 0' }}>
            <p style={{ fontSize:'3rem' }}>🛏️</p>
            <h3 style={{ fontFamily:'Playfair Display,serif', marginTop:'1rem' }}>No rooms found</h3>
            <p style={{ color:'var(--text-muted)', marginTop:'0.5rem' }}>Try adjusting your filters.</p>
          </div>
        ) : (
          <motion.div className="grid-3" initial="hidden" animate="show" variants={stagger}>
            {rooms.map(room => {
              const img = room.images?.find(i=>i.is_primary) || room.images?.[0];
              const imgUrl = img
                ? `/storage/${img.image_path}`
                : 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80';

              return (
                <motion.div key={room.id} variants={fadeUp} className="card room-card">
                  <div className="room-card__img">
                    <img src={imgUrl} alt={room.name} loading="lazy" />
                    <span className={`badge ${room.status==='available'?'badge-success': room.status==='maintenance'?'badge-warning':'badge-danger'} room-card__status`}>
                      {room.status === 'available' ? 'Available' : room.status === 'maintenance' ? 'Maintenance' : 'Booked & Fully Occupied'}
                    </span>
                  </div>
                  <div className="room-card__body">
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div>
                        <p style={{ fontSize:'0.75rem', color:'var(--gold)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em' }}>{room.type}</p>
                        <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.15rem', marginTop:'0.2rem' }}>{room.name}</h3>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <span style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--gold)' }}>Tsh{room.price_per_night}</span>
                        <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', display:'block' }}>/night</span>
                      </div>
                    </div>
                    <p style={{ color:'var(--text-muted)', fontSize:'0.87rem', marginTop:'0.6rem', lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                      {room.description}
                    </p>
                    <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:'0.5rem' }}>👥 Up to {room.capacity} guests</p>
                    <div style={{ display:'flex', gap:'0.6rem', marginTop:'1rem' }}>
                      <Link to={`/rooms/${room.id}`} className="btn btn-outline btn-sm" style={{ flex:1 }}>View Details</Link>
                      {room.status === 'available' ? (
                        <Link to={`/book/${room.id}`} className="btn btn-primary btn-sm" style={{ flex:1 }}>Book Now</Link>
                      ) : (
                        <button className="btn btn-ghost btn-sm" style={{ flex:1, cursor:'not-allowed', color:'var(--danger)', borderColor:'var(--danger)', opacity:0.7 }} disabled>
                          Fully Occupied
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      <style>{`
        .rooms-header { position:relative; overflow:hidden; }
        .rooms-header__bg {
          position:absolute; inset:0;
          background-size:cover; background-position:center;
        }
        .rooms-header__overlay { position:absolute; inset:0; background:rgba(10,9,7,0.45); }
        .rooms-filters {
          display:flex; gap:1rem; align-items:flex-end; flex-wrap:wrap;
          background:var(--surface); padding:1.25rem; border-radius:var(--radius);
          border:1px solid var(--border); margin-bottom:1.5rem;
        }
        .room-card__img { position:relative; height:220px; overflow:hidden; }
        .room-card__img img { width:100%; height:100%; object-fit:cover; transition:transform 0.5s ease; }
        .room-card:hover .room-card__img img { transform:scale(1.06); }
        .room-card__status { position:absolute; top:0.75rem; right:0.75rem; }
        .room-card__body { padding:1.2rem; }
        @keyframes pulse { 0%,100%{opacity:0.5;} 50%{opacity:0.8;} }
      `}</style>
    </div>
  );
}
