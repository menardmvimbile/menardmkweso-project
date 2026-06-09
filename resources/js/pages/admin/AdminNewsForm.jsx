import { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, Upload, Loader, Image as ImageIcon } from 'lucide-react';
import api from '../../api/axios';

export default function AdminNewsForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isEdit = Boolean(id);
  const fileRef = useRef();
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const { register, handleSubmit, reset, watch, formState:{ errors } } = useForm();
  const content = watch('content', '');

  const { data: articleData } = useQuery({
    queryKey: ['admin-news-detail', id],
    queryFn: () => api.get(`/news/${id}`).then(r => r.data.data),
    enabled: isEdit,
    onSuccess: (d) => reset({ title:d.title, excerpt:d.excerpt, content:d.content, published_at: d.published_at?.slice(0,10) }),
  });

  const saveMutation = useMutation({
    mutationFn: async (formData) => {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('excerpt', formData.excerpt || '');
      fd.append('content', formData.content);
      fd.append('published_at', formData.published_at || new Date().toISOString().slice(0,10));
      if (coverFile) fd.append('cover_image', coverFile);
      if (isEdit) fd.append('_method', 'PUT');
      const url = isEdit ? `/news/${id}` : '/news';
      return api.post(url, fd, { headers:{ 'Content-Type':'multipart/form-data' } });
    },
    onSuccess: () => {
      toast.success(`Article ${isEdit ? 'updated' : 'created'} successfully!`);
      qc.invalidateQueries(['admin-news']);
      navigate('/admin/news');
    },
    onError: () => toast.error('Failed to save article.'),
  });

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) { setCoverFile(file); setCoverPreview(URL.createObjectURL(file)); }
  };

  const existingCover = articleData?.cover_image ? `/storage/${articleData.cover_image}` : null;
  const displayCover = coverPreview || existingCover;

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
        <button onClick={() => navigate('/admin/news')} className="btn btn-ghost btn-icon">
          <ArrowLeft size={18}/>
        </button>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>{isEdit ? 'Edit Article' : 'New Article'}</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.88rem' }}>{isEdit ? `Editing: ${articleData?.title}` : 'Write a new hotel news article'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(d => saveMutation.mutate(d))}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'2rem', alignItems:'start' }}>
          {/* Main Content */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="card" style={{ padding:'2rem' }}>
            <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Article Title</label>
                <input {...register('title',{ required:'Title is required' })} className="form-input" placeholder="e.g. Grand Opening of Our New Spa" defaultValue={articleData?.title} />
                {errors.title && <span className="form-error">{errors.title.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Short Excerpt</label>
                <textarea {...register('excerpt')} className="form-textarea" rows={3} placeholder="Brief summary shown in news listing..." defaultValue={articleData?.excerpt} />
              </div>

              <div className="form-group">
                <label className="form-label">Article Content (HTML supported)</label>
                <textarea
                  {...register('content',{ required:'Content is required' })}
                  className="form-textarea"
                  rows={16}
                  placeholder="<p>Write your article here. HTML formatting is supported.</p>
<h2>Section Title</h2>
<p>More content...</p>"
                  defaultValue={articleData?.content}
                  style={{ fontFamily:'monospace', fontSize:'0.88rem' }}
                />
                {errors.content && <span className="form-error">{errors.content.message}</span>}
                <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', marginTop:'0.3rem' }}>Supports full HTML: headings, lists, bold, italic, images, etc.</p>
              </div>
            </div>
          </motion.div>

          {/* Sidebar: Cover + Publish */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            {/* Cover Image */}
            <div className="card" style={{ padding:'1.5rem' }}>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1rem', marginBottom:'1rem' }}>Cover Image</h3>
              <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleCoverChange} />

              {displayCover ? (
                <div style={{ position:'relative' }}>
                  <img src={displayCover} alt="cover" style={{ width:'100%', aspectRatio:'16/9', objectFit:'cover', borderRadius:'var(--radius-sm)' }} />
                  <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-ghost btn-sm" style={{ marginTop:'0.75rem', width:'100%' }}>
                    <Upload size={14}/> Change Cover
                  </button>
                </div>
              ) : (
                <div className="upload-area" onClick={() => fileRef.current?.click()}>
                  <ImageIcon size={28} color="var(--gold)" />
                  <p style={{ color:'var(--text-muted)', fontSize:'0.88rem', marginTop:'0.5rem' }}>Click to upload cover image</p>
                </div>
              )}
            </div>

            {/* Publish Settings */}
            <div className="card" style={{ padding:'1.5rem' }}>
              <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1rem', marginBottom:'1rem' }}>Publish Settings</h3>
              <div className="form-group">
                <label className="form-label">Publish Date</label>
                <input {...register('published_at')} type="date" className="form-input" defaultValue={articleData?.published_at?.slice(0,10) || new Date().toISOString().slice(0,10)} />
              </div>
              <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'1.25rem' }} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <><Loader size={16} className="spin"/> Saving...</> : `${isEdit ? 'Update' : 'Publish'} Article`}
              </button>
              <button type="button" onClick={() => navigate('/admin/news')} className="btn btn-ghost w-full" style={{ marginTop:'0.5rem' }}>
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      </form>

      <style>{`
        .upload-area { border:2px dashed var(--border); border-radius:var(--radius-sm); padding:2rem; text-align:center; cursor:pointer; transition:all var(--transition); }
        .upload-area:hover { border-color:var(--gold); background:rgba(201,168,76,0.04); }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
