import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, Upload, X, Star, StarOff, Trash2, Plus, Loader } from 'lucide-react';
import api from '../../api/axios';

const ROOM_TYPES = ['Standard','Deluxe','Suite','Executive Suite','Presidential Suite','Family'];
const STATUSES   = ['available','booked','maintenance'];

export default function AdminRoomForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isEdit = Boolean(id);
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [deletingImg, setDeletingImg] = useState(null);

  const { register, handleSubmit, reset, formState:{ errors } } = useForm();

  const { data: roomData, isLoading: roomLoading } = useQuery({
    queryKey: ['admin-room', id],
    queryFn: () => api.get(`/rooms/${id}`).then(r => r.data.data),
    enabled: isEdit,
    onSuccess: (d) => reset({ name:d.name, type:d.type, price_per_night:d.price_per_night, capacity:d.capacity, description:d.description, status:d.status }),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => isEdit ? api.put(`/rooms/${id}`, data) : api.post('/rooms', data),
    onSuccess: (res) => {
      toast.success(`Room ${isEdit ? 'updated' : 'created'} successfully!`);
      qc.invalidateQueries(['admin-rooms']);
      if (!isEdit) navigate(`/admin/rooms/${res.data.data.id}/edit`);
    },
    onError: () => toast.error('Failed to save room.'),
  });

  const uploadImages = async (files) => {
    if (!id) { toast.error('Save the room first, then upload images.'); return; }
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach(f => fd.append('images[]', f));
    try {
      await api.post(`/rooms/${id}/images`, fd, { headers:{ 'Content-Type':'multipart/form-data' } });
      toast.success('Images uploaded!');
      qc.invalidateQueries(['admin-room', id]);
    } catch { toast.error('Upload failed.'); }
    finally { setUploading(false); }
  };

  const setprimary = async (imgId) => {
    try {
      await api.put(`/rooms/${id}/images/${imgId}/primary`);
      toast.success('Primary image set.');
      qc.invalidateQueries(['admin-room', id]);
    } catch { toast.error('Failed.'); }
  };

  const deleteImage = async (imgId) => {
    setDeletingImg(imgId);
    try {
      await api.delete(`/rooms/${id}/images/${imgId}`);
      toast.success('Image deleted.');
      qc.invalidateQueries(['admin-room', id]);
    } catch { toast.error('Failed to delete image.'); }
    finally { setDeletingImg(null); }
  };

  const onSubmit = (data) => saveMutation.mutate(data);

  const images = roomData?.images || [];

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
        <button onClick={() => navigate('/admin/rooms')} className="btn btn-ghost btn-icon">
          <ArrowLeft size={18}/>
        </button>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>{isEdit ? 'Edit Room' : 'Add New Room'}</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.88rem' }}>{isEdit ? `Editing: ${roomData?.name}` : 'Fill in the room details'}</p>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:'2rem', alignItems:'start' }}>
        {/* Form */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="card" style={{ padding:'2rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.15rem', marginBottom:'1.5rem' }}>Room Details</h2>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
            <div className="form-group">
              <label className="form-label">Room Name</label>
              <input {...register('name',{ required:'Name required' })} className="form-input" placeholder="e.g. Deluxe King Room" defaultValue={roomData?.name} />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div className="form-group">
                <label className="form-label">Room Type</label>
                <select {...register('type',{ required:'Type required' })} className="form-select" defaultValue={roomData?.type || ROOM_TYPES[0]}>
                  {ROOM_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select {...register('status')} className="form-select" defaultValue={roomData?.status || 'available'}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div className="form-group">
                <label className="form-label">Price Per Night (Tsh)</label>
                <input {...register('price_per_night',{ required:'Price required', min:{ value:1, message:'Min $1' } })} className="form-input" type="number" placeholder="150" defaultValue={roomData?.price_per_night} />
                {errors.price_per_night && <span className="form-error">{errors.price_per_night.message}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Capacity (guests)</label>
                <input {...register('capacity',{ required:'Capacity required', min:{ value:1, message:'Min 1' } })} className="form-input" type="number" placeholder="2" defaultValue={roomData?.capacity} />
                {errors.capacity && <span className="form-error">{errors.capacity.message}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea {...register('description',{ required:'Description required' })} className="form-textarea" rows={5} placeholder="Describe the room features, amenities, and what makes it special..." defaultValue={roomData?.description} />
              {errors.description && <span className="form-error">{errors.description.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <><Loader size={16} className="spin"/> Saving...</> : `${isEdit ? 'Update' : 'Create'} Room`}
            </button>
          </form>
        </motion.div>

        {/* Image Upload */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}>
          <div className="card" style={{ padding:'1.5rem' }}>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.15rem', marginBottom:'1rem' }}>Room Photos</h2>

            {!isEdit && (
              <div style={{ padding:'1rem', background:'rgba(201,168,76,0.07)', borderRadius:'var(--radius-sm)', border:'1px solid rgba(201,168,76,0.2)', fontSize:'0.83rem', color:'var(--text-muted)', marginBottom:'1rem' }}>
                💡 Save the room first to enable image uploads.
              </div>
            )}

            {/* Upload Area */}
            <div
              className="upload-area"
              onClick={() => isEdit && fileRef.current?.click()}
              style={{ opacity: isEdit ? 1 : 0.5, cursor: isEdit ? 'pointer' : 'not-allowed' }}
            >
              <input ref={fileRef} type="file" multiple accept="image/*" style={{ display:'none' }} onChange={e => uploadImages(e.target.files)} />
              {uploading ? (
                <><div className="spinner" style={{ margin:'0 auto' }}/><p style={{ color:'var(--text-muted)', marginTop:'0.5rem' }}>Uploading...</p></>
              ) : (
                <>
                  <Upload size={28} color="var(--gold)" />
                  <p style={{ color:'var(--text-muted)', marginTop:'0.5rem', fontSize:'0.9rem' }}>Click to upload images</p>
                  <p style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>JPG, PNG, WEBP accepted</p>
                </>
              )}
            </div>

            {/* Image Grid */}
            {images.length > 0 && (
              <div style={{ marginTop:'1rem', display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.6rem' }}>
                {images.map(img => (
                  <div key={img.id} style={{ position:'relative', borderRadius:'var(--radius-sm)', overflow:'hidden', aspectRatio:'4/3', border: img.is_primary ? '2px solid var(--gold)' : '2px solid transparent' }}>
                    <img src={`/storage/${img.image_path}`} alt="room" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0)', transition:'background 0.2s' }} className="img-overlay" />
                    <div style={{ position:'absolute', top:'0.3rem', right:'0.3rem', display:'flex', gap:'0.3rem' }}>
                      <button onClick={() => setprimary(img.id)} className="btn btn-icon btn-sm" title={img.is_primary ? 'Primary' : 'Set as primary'} style={{ background:'rgba(0,0,0,0.6)', color: img.is_primary ? 'var(--gold)' : 'white', padding:'0.25rem' }}>
                        {img.is_primary ? <Star size={13} fill="var(--gold)"/> : <StarOff size={13}/>}
                      </button>
                      <button onClick={() => deleteImage(img.id)} disabled={deletingImg === img.id} className="btn btn-icon btn-sm" style={{ background:'rgba(0,0,0,0.6)', color:'var(--danger)', padding:'0.25rem' }}>
                        <Trash2 size={13}/>
                      </button>
                    </div>
                    {img.is_primary && (
                      <span style={{ position:'absolute', bottom:'0.3rem', left:'0.3rem', fontSize:'0.65rem', background:'var(--gold)', color:'#0f0e0c', padding:'0.15rem 0.4rem', borderRadius:'4px', fontWeight:700 }}>PRIMARY</span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {isEdit && images.length === 0 && (
              <p style={{ color:'var(--text-muted)', fontSize:'0.85rem', textAlign:'center', marginTop:'0.5rem' }}>No images uploaded yet.</p>
            )}
          </div>
        </motion.div>
      </div>

      <style>{`
        .upload-area {
          border: 2px dashed var(--border);
          border-radius: var(--radius);
          padding: 2rem;
          text-align: center;
          transition: all var(--transition);
        }
        .upload-area:hover { border-color: var(--gold); background: rgba(201,168,76,0.04); }
        .spin { animation: spin 1s linear infinite; }
        @media(max-width:900px) { form + div { display:none; } }
      `}</style>
    </div>
  );
}
