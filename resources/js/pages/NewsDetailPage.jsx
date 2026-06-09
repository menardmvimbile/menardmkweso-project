import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import api from '../api/axios';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ['news-detail', slug],
    queryFn: () => api.get(`/news/${slug}`).then(r => r.data.data),
  });

  if (isLoading) return <div style={{display:'flex',justifyContent:'center',padding:'4rem'}}><div className="spinner"/></div>;
  if (error || !data) return (
    <div style={{ textAlign:'center', padding:'4rem', minHeight:'60vh' }}>
      <h2>Article not found</h2>
      <Link to="/news" className="btn btn-primary" style={{ marginTop:'1rem' }}>Back to News</Link>
    </div>
  );

  return (
    <div style={{ minHeight:'80vh' }}>
      {/* Hero image */}
      {data.cover_image && (
        <div style={{ height:'400px', overflow:'hidden', position:'relative' }}>
          <img
            src={`/storage/${data.cover_image}`}
            alt={data.title}
            style={{ width:'100%', height:'100%', objectFit:'cover' }}
          />
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(15,14,12,0.9) 0%, transparent 60%)' }} />
        </div>
      )}

      <div className="container" style={{ padding:'3rem 1.5rem', maxWidth:'820px' }}>
        <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}>
          <Link to="/news" className="btn btn-ghost btn-sm" style={{ marginBottom:'1.5rem' }}>
            <ArrowLeft size={16} /> All News
          </Link>

          <p style={{ fontSize:'0.8rem', color:'var(--gold)', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase' }}>
            Hotel News
          </p>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.8rem,4vw,3rem)', marginTop:'0.5rem', lineHeight:1.2 }}>
            {data.title}
          </h1>

          <div style={{ display:'flex', gap:'1.5rem', marginTop:'1rem', flexWrap:'wrap' }}>
            <span style={{ display:'flex', alignItems:'center', gap:'0.4rem', fontSize:'0.85rem', color:'var(--text-muted)' }}>
              <Calendar size={14} color="var(--gold)" />
              {new Date(data.published_at).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
            </span>
          </div>

          <div className="gold-divider" style={{ margin:'1.5rem 0', marginLeft:0 }} />

          {/* Content */}
          <div
            className="news-content"
            dangerouslySetInnerHTML={{ __html: data.content }}
          />

          <div style={{ marginTop:'3rem', paddingTop:'2rem', borderTop:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem' }}>
            <Link to="/news" className="btn btn-outline">
              <ArrowLeft size={16} /> Back to News
            </Link>
            <Link to="/rooms" className="btn btn-primary">Explore Our Rooms</Link>
          </div>
        </motion.div>
      </div>

      <style>{`
        .news-content { color: var(--text-muted); line-height: 1.9; font-size: 1.02rem; }
        .news-content h1,.news-content h2,.news-content h3 { font-family:'Playfair Display',serif; color:var(--text); margin:1.5rem 0 0.75rem; }
        .news-content p { margin-bottom: 1.2rem; }
        .news-content img { border-radius:var(--radius); margin:1.5rem 0; max-width:100%; }
        .news-content ul,.news-content ol { padding-left:1.5rem; margin-bottom:1.2rem; }
        .news-content li { margin-bottom:0.4rem; }
        .news-content a { color:var(--gold); text-decoration:underline; }
        .news-content blockquote { border-left:3px solid var(--gold); padding-left:1.25rem; margin:1.5rem 0; font-style:italic; color:var(--text-light); }
      `}</style>
    </div>
  );
}
