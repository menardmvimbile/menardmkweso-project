import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import api from '../../api/axios';

export default function AdminNews() {
  const qc = useQueryClient();
  const [deleting, setDeleting] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-news'],
    queryFn: () => api.get('/news').then(r => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/news/${id}`),
    onSuccess: () => { toast.success('Article deleted.'); qc.invalidateQueries(['admin-news']); setDeleting(null); },
    onError: () => toast.error('Failed to delete article.'),
  });

  const articles = data?.data || [];

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>News &amp; Updates</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.2rem' }}>Manage hotel news and announcements</p>
        </div>
        <Link to="/admin/news/new" className="btn btn-primary">
          <Plus size={16}/> New Article
        </Link>
      </div>

      {isLoading ? <div className="spinner"/> : (
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="card">
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Excerpt</th>
                  <th>Published</th>
                  <th style={{ textAlign:'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--text-muted)', padding:'3rem' }}>
                    No articles yet. <Link to="/admin/news/new" style={{ color:'var(--gold)' }}>Create first article</Link>
                  </td></tr>
                ) : articles.map(article => (
                  <tr key={article.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                        {article.cover_image ? (
                          <img src={`/storage/${article.cover_image}`} alt="" style={{ width:48, height:48, borderRadius:'var(--radius-sm)', objectFit:'cover', flexShrink:0 }} />
                        ) : (
                          <div style={{ width:48, height:48, borderRadius:'var(--radius-sm)', background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 }}>📰</div>
                        )}
                        <div>
                          <div style={{ fontWeight:600, color:'var(--text)', lineHeight:1.3 }}>{article.title}</div>
                          <div style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginTop:'0.2rem' }}>/{article.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth:280 }}>
                      <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
                        {article.excerpt}
                      </p>
                    </td>
                    <td style={{ whiteSpace:'nowrap', color:'var(--text-muted)', fontSize:'0.85rem' }}>
                      {article.published_at ? new Date(article.published_at).toLocaleDateString('en-US',{ year:'numeric',month:'short',day:'numeric' }) : '—'}
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:'0.5rem', justifyContent:'flex-end' }}>
                        <Link to={`/news/${article.slug}`} target="_blank" className="btn btn-ghost btn-icon" title="Preview">
                          <Eye size={15}/>
                        </Link>
                        <Link to={`/admin/news/${article.id}/edit`} className="btn btn-ghost btn-icon" title="Edit">
                          <Edit2 size={15}/>
                        </Link>
                        {deleting === article.id ? (
                          <div style={{ display:'flex', gap:'0.4rem' }}>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteMutation.mutate(article.id)} disabled={deleteMutation.isPending}>Confirm</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setDeleting(null)}>Cancel</button>
                          </div>
                        ) : (
                          <button className="btn btn-ghost btn-icon" title="Delete" onClick={() => setDeleting(article.id)} style={{ color:'var(--danger)' }}>
                            <Trash2 size={15}/>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
