import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const fadeUp = { hidden:{opacity:0,y:24}, show:{opacity:1,y:0} };
const stagger = { show:{ transition:{ staggerChildren:0.08 } } };

export default function NewsPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['news'],
    queryFn: () => api.get('/news').then(r => r.data),
  });

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data),
  });

  const settings = settingsData || {};
  const newsBg = settings.news_section_bg_image
    ? `/storage/${settings.news_section_bg_image}`
    : 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&q=80';

  const articles = (data?.data || []).filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.excerpt?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight:'80vh' }}>
      {/* Header */}
      <div style={{ position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage: `url('${newsBg}')`, backgroundSize:'cover', backgroundPosition:'center', filter:'brightness(0.55)' }} />
        <div className="container" style={{ position:'relative', zIndex:1, textAlign:'center', padding:'4rem 1.5rem' }}>
          <motion.p initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} style={{ fontSize:'0.8rem', color:'var(--gold)', fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase' }}>
            {settings.news_page_eyebrow || 'Stay Informed'}
          </motion.p>
          <motion.h1 initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}} style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(2rem,5vw,3.5rem)', marginTop:'0.5rem' }}>
            {settings.news_page_title || <>Hotel <span className="gradient-text">News</span> &amp; Updates</>}
          </motion.h1>
          <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.2}} style={{ color:'var(--text-muted)', marginTop:'0.75rem', maxWidth:520, margin:'0.75rem auto 0' }}>
            {settings.news_page_subtitle || 'Catch up on the latest news, events, and updates from Lodge Executive Hotel.'}
          </motion.p>
        </div>
      </div>

      <div className="container section">
        {/* Search */}
        <div style={{ maxWidth:480, margin:'0 auto 2.5rem', position:'relative' }}>
          <Search size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft:'2.5rem' }}
            placeholder="Search news articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="spinner" />
        ) : articles.length === 0 ? (
          <div style={{ textAlign:'center', padding:'4rem 0' }}>
            <p style={{ fontSize:'3rem' }}>📰</p>
            <h3 style={{ fontFamily:'Playfair Display,serif', marginTop:'1rem' }}>No articles found</h3>
          </div>
        ) : (
          <motion.div className="grid-3" initial="hidden" animate="show" variants={stagger}>
            {articles.map(article => {
              const imgUrl = article.cover_image
                ? `/storage/${article.cover_image}`
                : null;
              return (
                <motion.div key={article.id} variants={fadeUp} className="card news-card">
                  {imgUrl ? (
                    <img src={imgUrl} alt={article.title} style={{ width:'100%', height:'200px', objectFit:'cover' }} />
                  ) : (
                    <div style={{ height:'200px', background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'3rem' }}>📰</div>
                  )}
                  <div style={{ padding:'1.25rem' }}>
                    <p style={{ fontSize:'0.75rem', color:'var(--gold)', fontWeight:600, letterSpacing:'0.06em' }}>
                      {new Date(article.published_at).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
                    </p>
                    <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem', margin:'0.4rem 0', lineHeight:1.35 }}>{article.title}</h3>
                    <p style={{ color:'var(--text-muted)', fontSize:'0.87rem', lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                      {article.excerpt}
                    </p>
                    <Link to={`/news/${article.slug}`} style={{ display:'inline-flex', alignItems:'center', gap:'0.3rem', marginTop:'1rem', fontSize:'0.88rem', color:'var(--gold)', fontWeight:600 }}>
                      Read More <ArrowRight size={14} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
