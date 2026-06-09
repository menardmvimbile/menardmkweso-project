import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, X, Video, Loader, Trash2, Edit } from 'lucide-react';
import api from '../../api/axios';

export default function AdminVideos() {
  const qc = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const { data: videos, isLoading } = useQuery({
    queryKey: ['admin-videos'],
    queryFn: () => api.get('/videos').then(r => r.data.data),
  });

  const saveMutation = useMutation({
    mutationFn: (fd) => {
      if (editingVideo) {
        return api.post(`/videos/${editingVideo.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      return api.post('/videos', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => {
      toast.success(`Video ${editingVideo ? 'updated' : 'added'} successfully!`);
      qc.invalidateQueries({ queryKey: ['admin-videos'] });
      closeForm();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to save video');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/videos/${id}`),
    onSuccess: () => {
      toast.success('Video deleted successfully!');
      qc.invalidateQueries({ queryKey: ['admin-videos'] });
    },
    onError: () => toast.error('Failed to delete video')
  });

  const openForm = (video = null) => {
    setEditingVideo(video);
    if (video) {
      setValue('title', video.title);
      setValue('description', video.description || '');
      setValue('is_active', video.is_active);
    } else {
      reset({ title: '', description: '', is_active: true });
    }
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingVideo(null);
    reset();
  };

  const onSubmit = (data) => {
    const fd = new FormData();
    fd.append('title', data.title);
    if (data.description) fd.append('description', data.description);
    fd.append('is_active', data.is_active ? 1 : 0);
    
    if (data.video_file && data.video_file[0]) {
      fd.append('video_file', data.video_file[0]);
    } else if (!editingVideo) {
      toast.error('Please select a video file.');
      return;
    }

    saveMutation.mutate(fd);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Playfair Display,serif', fontSize: '1.8rem' }}>Videos</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Manage promotional videos</p>
        </div>
        <button onClick={() => openForm()} className="btn btn-primary" style={{ gap: '0.5rem' }}>
          <Plus size={16} /> Add Video
        </button>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Loader className="spin" size={32} style={{ margin: '0 auto', color: 'var(--gold)' }} />
        </div>
      ) : (
        <div className="grid-3" style={{ gap: '1.5rem' }}>
          {videos?.map(video => (
            <motion.div key={video.id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{video.title}</h3>
                <span className={`badge ${video.is_active ? 'badge-success' : 'badge-danger'}`}>
                  {video.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              
              <div style={{ background: '#000', borderRadius: 'var(--radius)', overflow: 'hidden', aspectRatio: '16/9' }}>
                <video src={`/storage/${video.video_path}`} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{video.description}</p>
              
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button onClick={() => openForm(video)} className="btn btn-outline btn-sm" style={{ flex: 1, gap: '0.4rem' }}>
                  <Edit size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(video.id)} className="btn btn-outline btn-sm" style={{ flex: 1, gap: '0.4rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </motion.div>
          ))}
          {videos?.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)', color: 'var(--text-muted)' }}>
              <Video size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <p>No videos found. Click "Add Video" to upload one.</p>
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {formOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }} onClick={closeForm} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="card" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '500px', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontFamily: 'Playfair Display,serif' }}>{editingVideo ? 'Edit Video' : 'Add New Video'}</h2>
                <button onClick={closeForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={20} /></button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input {...register('title', { required: 'Title is required' })} className="form-input" placeholder="Video title" />
                  {errors.title && <span className="form-error">{errors.title.message}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea {...register('description')} className="form-input" rows="3" placeholder="Brief description of the video" />
                </div>

                <div className="form-group">
                  <label className="form-label">Video File {editingVideo && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Leave empty to keep current)</span>}</label>
                  <input {...register('video_file')} type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" className="form-input" style={{ padding: '0.4rem' }} />
                </div>

                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                  <input type="checkbox" {...register('is_active')} id="is_active" style={{ width: '1rem', height: '1rem', accentColor: 'var(--gold)' }} />
                  <label htmlFor="is_active" style={{ cursor: 'pointer', fontWeight: 600 }}>Active (Visible to public)</label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                  <button type="button" onClick={closeForm} className="btn btn-outline">Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
                    {saveMutation.isPending ? <Loader className="spin" size={16} /> : 'Save Video'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
