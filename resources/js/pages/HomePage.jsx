import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BedDouble, Star, Wifi, Coffee, Car, Utensils, ChevronDown } from 'lucide-react';
import api from '../api/axios';

const fadeUp = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

function RoomCard({ room }) {
  const img = room.images?.find(i => i.is_primary) || room.images?.[0];
  const imgUrl = img ? `/storage/${img.image_path}` : 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80';

  return (
    <motion.div variants={fadeUp} className="card room-card">
      <div className="room-card__img">
        <img src={imgUrl} alt={room.name} loading="lazy" />
        {/* Price overlay */}
        <div className="room-card__price-tag">
          <span style={{ fontSize:'1.1rem', fontWeight:800, color:'var(--gold)' }}>Tsh{Number(room.price_per_night).toLocaleString()}</span>
          <span style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.7)', display:'block' }}>/night</span>
        </div>
        <span className={`badge ${room.status === 'available' ? 'badge-success' : 'badge-danger'} room-card__status`}>
          {room.status === 'available' ? '✓ Available' : '✗ Booked'}
        </span>
      </div>
      <div className="room-card__body">
        <p style={{ fontSize:'0.72rem', color:'var(--gold)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.09em' }}>{room.type}</p>
        <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.15rem', marginTop:'0.2rem', color:'var(--text)' }}>{room.name}</h3>
        <p style={{ color:'var(--text-muted)', fontSize:'0.86rem', marginTop:'0.5rem', lineHeight:1.65,
                    display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          {room.description}
        </p>
        <div style={{ display:'flex', gap:'0.6rem', marginTop:'0.8rem', flexWrap:'wrap' }}>
          <span className="chip">👥 {room.capacity} Guests</span>
          <span className="chip">🛏️ {room.type}</span>
        </div>
        <div style={{ display:'flex', gap:'0.6rem', marginTop:'1rem' }}>
          <Link to={`/rooms/${room.id}`} className="btn btn-ghost btn-sm" style={{ flex:1 }}>Details</Link>
          {room.status === 'available' && (
            <Link to={`/book/${room.id}`} className="btn btn-primary btn-sm" style={{ flex:1 }}>Book Now</Link>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function NewsCard({ article }) {
  return (
    <motion.div variants={fadeUp} className="card news-card">
      {article.cover_image ? (
        <div className="news-card__img-wrap">
          <img src={`/storage/${article.cover_image}`} alt={article.title} className="news-card__img" />
          <div className="news-card__img-overlay" />
        </div>
      ) : (
        <div style={{ height:'8px', background:'linear-gradient(90deg,var(--gold-light),var(--gold))' }} />
      )}
      <div className="news-card__body">
        <p style={{ fontSize:'0.72rem', color:'var(--gold)', fontWeight:700, letterSpacing:'0.07em', textTransform:'uppercase' }}>
          {new Date(article.published_at).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}
        </p>
        <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.08rem', margin:'0.4rem 0 0.5rem', color:'var(--text)', lineHeight:1.35 }}>
          {article.title}
        </h3>
        <p style={{ color:'var(--text-muted)', fontSize:'0.86rem', lineHeight:1.65,
                    display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
          {article.excerpt}
        </p>
        <Link to={`/news/${article.slug}`}
          style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem',
                   marginTop:'1rem', fontSize:'0.86rem', color:'var(--gold)', fontWeight:700 }}>
          Read more <ArrowRight size={13} />
        </Link>
      </div>
    </motion.div>
  );
}

export default function HomePage() {
  const { data: roomsData } = useQuery({ queryKey: ['rooms-featured'], queryFn: () => api.get('/rooms?limit=3').then(r => r.data) });
  const { data: newsData }  = useQuery({ queryKey: ['news-latest'],  queryFn: () => api.get('/news?limit=3').then(r => r.data)  });
  const { data: settingsData } = useQuery({ queryKey: ['settings'], queryFn: () => api.get('/settings').then(r => r.data.data) });
  const { data: videosData } = useQuery({ queryKey: ['videos'], queryFn: () => api.get('/videos').then(r => r.data.data) });

  const rooms = roomsData?.data || [];
  const news  = newsData?.data  || [];
  const settings = settingsData || {};
  const videos = videosData || [];

  const heroBg = settings.hero_bg_image ? `/storage/${settings.hero_bg_image}` : 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1600&q=80';

  const amenities = [
    { icon: <Wifi size={28} />, label: 'High-Speed WiFi' },
    { icon: <Coffee size={28} />, label: 'Breakfast Included' },
    { icon: <Car size={28} />, label: 'Free Parking' },
    { icon: <Utensils size={28} />, label: 'Fine Dining' },
  ];

  return (
    <>
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero__bg" style={{ backgroundImage: `url('${heroBg}')` }} />
        <div className="hero__overlay" />
        <div className="container hero__content">
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.p variants={fadeUp} className="hero__eyebrow">
              ★ Welcome to Mango
            </motion.p>
            <motion.h1 variants={fadeUp} className="hero__title">
              Lodge <span className="gradient-text">Executive</span> 
            </motion.h1>
            <motion.p variants={fadeUp} className="hero__subtitle">
              Experience unparalleled luxury and comfort in every stay. Where elegance meets modern sophistication.
            </motion.p>
            <motion.div variants={fadeUp} style={{ display:'flex', gap:'1rem', flexWrap:'wrap' }}>
              <Link to="/rooms" className="btn btn-primary btn-lg">
                <BedDouble size={18} /> Explore Rooms
              </Link>
              <Link to="/book" className="btn btn-outline btn-lg">
                Book Your Stay <ArrowRight size={18} />
              </Link>
            </motion.div>

            {/* Quick stats */}
            <motion.div variants={fadeUp} className="hero__stats">
              {[['50+','Luxury Rooms'],['1000+','Happy Guests'],['15+','Years of Service'],['4.9','Guest Rating']].map(([num, lbl]) => (
                <div key={lbl} className="hero__stat">
                  <span className="hero__stat-num gradient-text">{num}</span>
                  <span className="hero__stat-lbl">{lbl}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
        <a href="#rooms" className="hero__scroll">
          <ChevronDown size={24} className="hero__scroll-icon" />
        </a>
      </section>

      {/* ── AMENITIES ── */}
      <section className="section-sm" style={{ background:'linear-gradient(135deg,#fffdf7 0%,#fdf8ee 50%,#fffdf7 100%)', borderTop:'1px solid rgba(184,136,42,0.18)', borderBottom:'1px solid rgba(184,136,42,0.18)' }}>
        <div className="container">
          <motion.div
            className="amenities-grid"
            initial="hidden" whileInView="show" viewport={{ once:true }} variants={stagger}
          >
            {amenities.map(a => (
              <motion.div key={a.label} variants={fadeUp} className="amenity-item">
                <span className="amenity-icon">{a.icon}</span>
                <span className="amenity-label">{a.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURED ROOMS ── */}
      <section
        id="rooms"
        className="section"
        style={{
          position: 'relative',
          background: settings.rooms_section_bg_image
            ? 'transparent'
            : '#ffffff',
        }}
      >
        {settings.rooms_section_bg_image && (
          <>
            <div style={{
              position:'absolute', inset:0, zIndex:0,
              backgroundImage:`url('/storage/${settings.rooms_section_bg_image}')`,
              backgroundSize:'cover', backgroundPosition:'center',
            }} />
            <div style={{ position:'absolute', inset:0, zIndex:0, background:'rgba(10,9,7,0.45)' }} />
          </>
        )}
        <div className="container" style={{ position:'relative', zIndex:1 }}>
          <motion.div initial="hidden" whileInView="show" viewport={{ once:true }} variants={stagger}>
            <motion.p variants={fadeUp} style={{ textAlign:'center', fontSize:'0.8rem', color:'#b8882a', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>
              Our Accommodations
            </motion.p>
            <motion.h2 variants={fadeUp} className="section-title" style={{ marginTop:'0.5rem', color: settings.rooms_section_bg_image ? '#ffffff' : '#1a1612' }}>Featured Rooms</motion.h2>
            <motion.div variants={fadeUp}><div className="gold-divider" /></motion.div>
            <motion.p variants={fadeUp} className="section-subtitle" style={{ marginTop:'0.75rem', color: settings.rooms_section_bg_image ? '#eae5dd' : '#6b5f52' }}>
              Each room is thoughtfully designed for your comfort and relaxation.
            </motion.p>

            <motion.div variants={stagger} className="grid-3" style={{ marginTop:'2.5rem' }}>
              {rooms.length ? rooms.map(r => <RoomCard key={r.id} room={r} />) : (
                [1,2,3].map(i => <div key={i} className="card" style={{ height:'380px', background:'var(--surface)', animation:'pulse 1.5s ease infinite' }} />)
              )}
            </motion.div>

            <motion.div variants={fadeUp} style={{ textAlign:'center', marginTop:'2.5rem' }}>
              <Link to="/rooms" className="btn btn-outline btn-lg">
                View All Rooms <ArrowRight size={18} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── ABOUT STRIP ── */}
      <section className="section" style={{ background:'#fdf8ee' }}>
        <div className="container">
          <div className="about-grid">
            <motion.div initial={{ opacity:0, x:-40 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} transition={{ duration:0.6 }}>
              <p style={{ fontSize:'0.8rem', color:'#b8882a', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>About Us</p>
              <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.8rem,3vw,2.6rem)', marginTop:'0.5rem', lineHeight:1.2, color:'#1a1612' }}
                dangerouslySetInnerHTML={{ __html: settings.about_us_title
                  ? settings.about_us_title.replace(/Exceptional/g, '<span class="gradient-text">Exceptional</span>')
                  : 'A Legacy of <span class="gradient-text">Exceptional</span> Hospitality' }}
              />
              <div className="gold-divider" style={{ margin:'1.25rem 0' }} />
              {(settings.about_us_description
                ? settings.about_us_description.split('\n\n')
                : [
                    'For over 15 years, Mango Lodge Executive  has been redefining the standards of luxury accommodation. Our commitment to excellence ensures every guest experiences unparalleled comfort and personalized service.',
                    'From our beautifully appointed rooms to world-class dining, every aspect of your stay is crafted to perfection. Our dedicated team is available around the clock to make your stay truly memorable.',
                  ]
              ).map((para, i) => (
                <p key={i} style={{ color:'#6b5f52', lineHeight:1.8, fontSize:'0.97rem', marginTop: i > 0 ? '1rem' : 0 }}>
                  {para}
                </p>
              ))}
              <div style={{ display:'flex', gap:'2rem', marginTop:'2rem', flexWrap:'wrap' }}>
                {[['24/7','Concierge Service'],['5★','Hotel Rating'],['100%','Satisfaction']].map(([num,lbl]) => (
                  <div key={lbl}>
                    <div style={{ fontSize:'1.8rem', fontWeight:700, fontFamily:'Playfair Display,serif', color:'#b8882a' }}>{num}</div>
                    <div style={{ fontSize:'0.85rem', color:'#6b5f52' }}>{lbl}</div>
                  </div>
                ))}
              </div>
              <Link to="/rooms" className="btn btn-primary" style={{ marginTop:'2rem' }}>Explore Our Rooms <ArrowRight size={16} /></Link>
            </motion.div>
            <motion.div
              initial={{ opacity:0, x:40 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} transition={{ duration:0.6, delay:0.2 }}
              style={{ borderRadius:'var(--radius-lg)', overflow:'hidden', aspectRatio:'4/3' }}
            >
              <img
                src={settings.about_us_image
                  ? `/storage/${settings.about_us_image}`
                  : 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80'}
                alt="Hotel lobby"
                style={{ width:'100%', height:'100%', objectFit:'cover' }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PROMOTIONAL VIDEOS ── */}
      {(settings.promo_video || videos.length > 0) && (
        <section className="section" style={{ background: '#1a1612', color: '#fff', textAlign: 'center' }}>
          <div className="container">
            <motion.div initial="hidden" whileInView="show" viewport={{ once:true }} variants={stagger}>
              <motion.p variants={fadeUp} style={{ fontSize:'0.8rem', color:'#b8882a', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>
                Experience Mango
              </motion.p>
              <motion.h2 variants={fadeUp} className="section-title" style={{ marginTop:'0.5rem', color: '#fff' }}>
                Take a Tour
              </motion.h2>
              <motion.div variants={fadeUp}><div className="gold-divider" style={{ margin: '0 auto 2.5rem' }} /></motion.div>
              
              <motion.div variants={fadeUp} style={{ display: 'grid', gridTemplateColumns: videos.length > 1 ? 'repeat(auto-fit, minmax(400px, 1fr))' : '1fr', gap: '2rem', maxWidth: videos.length > 1 ? '1200px' : '900px', margin: '0 auto' }}>
                {/* Legacy single promo video from settings */}
                {settings.promo_video && videos.length === 0 && (
                  <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.4)', border: '1px solid rgba(184,136,42,0.2)' }}>
                    <video 
                      src={`/storage/${settings.promo_video}`} 
                      controls 
                      style={{ width: '100%', display: 'block', backgroundColor: '#000', maxHeight: '70vh' }}
                      poster={settings.hero_bg_image ? `/storage/${settings.hero_bg_image}` : ''}
                    />
                  </div>
                )}
                
                {/* Multiple videos from database */}
                {videos.map(video => (
                  <div key={video.id} style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.4)', border: '1px solid rgba(184,136,42,0.2)' }}>
                    <video 
                      src={`/storage/${video.video_path}`} 
                      controls 
                      style={{ width: '100%', display: 'block', backgroundColor: '#000', maxHeight: '70vh' }}
                    />
                    {(video.title || video.description) && (
                      <div style={{ padding: '1.5rem', background: 'var(--surface)', color: 'var(--text)', textAlign: 'left' }}>
                        {video.title && <h3 style={{ fontSize: '1.2rem', fontFamily: 'Playfair Display,serif', marginBottom: video.description ? '0.5rem' : '0' }}>{video.title}</h3>}
                        {video.description && <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{video.description}</p>}
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── NEWS ── */}
      {news.length > 0 && (
        <section
          className="section"
          style={{
            position: 'relative',
            background: settings.news_section_bg_image
              ? 'transparent'
              : '#ffffff',
          }}
        >
          {settings.news_section_bg_image && (
            <>
              <div style={{
                position:'absolute', inset:0, zIndex:0,
                backgroundImage:`url('/storage/${settings.news_section_bg_image}')`,
                backgroundSize:'cover', backgroundPosition:'center',
              }} />
              <div style={{ position:'absolute', inset:0, zIndex:0, background:'rgba(10,9,7,0.45)' }} />
            </>
          )}
          <div className="container" style={{ position:'relative', zIndex:1 }}>
            <motion.div initial="hidden" whileInView="show" viewport={{ once:true }} variants={stagger}>
              <motion.p variants={fadeUp} style={{ textAlign:'center', fontSize:'0.8rem', color:'#b8882a', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>
                Latest Updates
              </motion.p>
              <motion.h2 variants={fadeUp} className="section-title" style={{ marginTop:'0.5rem', color: settings.news_section_bg_image ? '#ffffff' : '#1a1612' }}>Mango Lodge News</motion.h2>
              <motion.div variants={fadeUp}><div className="gold-divider" /></motion.div>

              <motion.div variants={stagger} className="grid-3" style={{ marginTop:'2.5rem' }}>
                {news.map(n => <NewsCard key={n.id} article={n} />)}
              </motion.div>

              <motion.div variants={fadeUp} style={{ textAlign:'center', marginTop:'2.5rem' }}>
                <Link to="/news" className="btn btn-outline btn-lg">All News <ArrowRight size={18} /></Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── CTA BANNER ── */}
      <section className="cta-banner">
        <div className="container" style={{ textAlign:'center', position:'relative', zIndex:1 }}>
          <motion.div initial={{ opacity:0, y:24 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
            <p style={{ fontSize:'0.8rem', color:'#b8882a', fontWeight:700, letterSpacing:'0.14em', textTransform:'uppercase' }}>✦ Limited Availability ✦</p>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.8rem,4vw,3rem)', marginTop:'0.5rem', color:'#1a1612' }}>
              Ready for an <span className="gradient-text">Unforgettable</span> Stay?
            </h2>
            <p style={{ color:'#6b5f52', maxWidth:'500px', margin:'1rem auto', lineHeight:1.7 }}>
              Reserve your room today and enjoy exclusive benefits, complimentary breakfast, and world-class amenities.
            </p>
            <div style={{ display:'flex', gap:'1rem', justifyContent:'center', marginTop:'1.5rem', flexWrap:'wrap' }}>
              <Link to="/rooms" className="btn btn-lg" style={{ background:'linear-gradient(135deg,#c9a84c,#a07830)', color:'#fff', fontWeight:700, boxShadow:'0 6px 28px rgba(184,136,42,0.35)', letterSpacing:'0.04em' }}>
                Book Your Stay <ArrowRight size={18} />
              </Link>
              <Link to="/rooms" className="btn btn-lg" style={{ background:'transparent', border:'2px solid #b8882a', color:'#b8882a', fontWeight:700 }}>
                View All Rooms
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <style>{`
        /* Hero */
        .hero { position:relative; min-height:100vh; display:flex; align-items:center; overflow:hidden; }
        .hero__bg {
          position:absolute; inset:0;
          background-size:cover; background-position:center;
          transform:scale(1.05);
          animation:subtleZoom 20s ease-in-out infinite alternate;
        }
        @keyframes subtleZoom { from { transform:scale(1.05); } to { transform:scale(1.12); } }
        /* Hero Overlay (Darkened for better contrast, removing the "fog") */
        .hero__overlay {
          position:absolute; inset:0;
          background:linear-gradient(160deg,
            rgba(10,9,7,0.7) 0%,
            rgba(15,13,10,0.4) 45%,
            rgba(20,17,13,0.6) 100%
          );
        }
        .hero__content { position:relative; z-index:1; padding: 8rem 0 4rem; max-width:700px; }
        .hero__eyebrow {
          font-size:0.85rem;
          color:#e0b252;
          font-weight:700;
          letter-spacing:0.14em;
          text-transform:uppercase;
          margin-bottom:1rem;
          text-shadow:0 1px 10px rgba(201,168,76,0.3);
        }
        .hero__title { font-family:'Playfair Display',serif; font-size:clamp(2.8rem,6vw,5rem); line-height:1.1; margin-bottom:1.25rem; color:#ffffff; }
        .hero__subtitle { color:rgba(255,255,255,0.9); font-size:1.1rem; max-width:520px; line-height:1.7; margin-bottom:2rem; }
        .hero__stats {
          display:flex; gap:2.5rem; margin-top:3rem; flex-wrap:wrap;
          padding-top:2rem;
          border-top:1px solid rgba(255,255,255,0.15);
        }
        .hero__stat { display:flex; flex-direction:column; }
        .hero__stat-num { font-family:'Playfair Display',serif; font-size:1.8rem; font-weight:700; color:#e0b252; }
        .hero__stat-lbl { font-size:0.8rem; color:rgba(255,255,255,0.8); margin-top:0.2rem; letter-spacing:0.04em; }
        .hero__scroll { position:absolute; bottom:2rem; left:50%; transform:translateX(-50%); color:var(--gold); opacity:0.7; }
        .hero__scroll-icon { animation:bounce 2s ease infinite; }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(8px)} }

        /* Amenities — warm white strip */
        .amenities-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; }
        .amenity-item {
          display:flex; flex-direction:column; align-items:center; gap:0.75rem;
          padding:1.75rem 1rem;
          border-radius:var(--radius);
          border:1px solid rgba(184,136,42,0.2);
          background:#ffffff;
          box-shadow:0 2px 12px rgba(0,0,0,0.06);
          transition:all var(--transition);
        }
        .amenity-item:hover {
          border-color:#b8882a;
          background:#fffdf7;
          transform:translateY(-3px);
          box-shadow:0 8px 28px rgba(184,136,42,0.15);
        }
        .amenity-icon {
          color:#b8882a;
          background:rgba(184,136,42,0.1);
          padding:0.65rem;
          border-radius:50%;
          display:flex;
          align-items:center;
          justify-content:center;
        }
        .amenity-label { font-size:0.88rem; font-weight:600; color:#3a3028; text-align:center; }

        /* Room Cards */
        .room-card__img { position:relative; height:220px; overflow:hidden; }
        .room-card__img img { width:100%; height:100%; object-fit:cover; transition:transform 0.55s ease; }
        .room-card:hover .room-card__img img { transform:scale(1.07); }
        .room-card__status { position:absolute; top:0.75rem; left:0.75rem; }
        .room-card__price-tag {
          position:absolute; bottom:0.75rem; right:0.75rem;
          background:rgba(10,9,7,0.75); backdrop-filter:blur(8px);
          border:1px solid rgba(212,175,55,0.3);
          border-radius:10px; padding:0.35rem 0.7rem;
          text-align:right;
        }
        .room-card__body { padding:1.2rem; background:var(--surface); }
        .card { background:var(--surface) !important; border:1px solid var(--border) !important; box-shadow:var(--shadow-sm); }
        .card:hover { border-color:rgba(184,136,42,0.35) !important; box-shadow:var(--shadow-lg); }

        /* News Cards */
        .news-card__img-wrap { position:relative; overflow:hidden; height:195px; }
        .news-card__img { width:100%; height:100%; object-fit:cover; transition:transform 0.55s ease; }
        .news-card:hover .news-card__img { transform:scale(1.05); }
        .news-card__img-overlay {
          position:absolute; inset:0;
          background:linear-gradient(to bottom,transparent 40%,rgba(10,9,7,0.45) 100%);
        }
        .news-card__body { padding:1.2rem; }

        /* About */
        .about-grid { display:grid; grid-template-columns:1fr 1fr; gap:4rem; align-items:center; }

        /* CTA Banner — soft warm white */
        .cta-banner {
          padding:6rem 0;
          background:linear-gradient(160deg, #fdf8ee 0%, #fff9f0 50%, #fdf8ee 100%);
          border-top:1px solid rgba(184,136,42,0.2);
          border-bottom:1px solid rgba(184,136,42,0.2);
          position:relative; overflow:hidden;
        }
        .cta-banner::before {
          content:''; position:absolute; inset:0;
          background:radial-gradient(ellipse 70% 90% at 50% 50%, rgba(184,136,42,0.06) 0%, transparent 65%);
        }

        @media(max-width:900px) { .amenities-grid{grid-template-columns:repeat(2,1fr);} .about-grid{grid-template-columns:1fr;gap:2rem;} }
        @media(max-width:600px) { .amenities-grid{grid-template-columns:1fr 1fr;} .hero__stats{gap:1.5rem;} }
        @keyframes pulse { 0%,100%{opacity:0.5;} 50%{opacity:0.8;} }
      `}</style>
    </>
  );
}
