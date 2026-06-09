import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Image as ImageIcon } from 'lucide-react';
import api from '../../api/axios';

export default function AdminRooms() {
  const qc = useQueryClient();
  const [deleting, setDeleting] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-rooms'],
    queryFn: () => api.get('/rooms').then(r => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/rooms/${id}`),
    onSuccess: () => { toast.success('Room deleted.'); qc.invalidateQueries(['admin-rooms']); setDeleting(null); },
    onError: () => toast.error('Failed to delete room.'),
  });

  const rooms = data?.data || [];

  const statusClass = (s) => ({ available:'badge-success', booked:'badge-warning', maintenance:'badge-danger' }[s] || 'badge-info');

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>Rooms</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.2rem' }}>Manage hotel rooms and images</p>
        </div>
        <Link to="/admin/rooms/new" className="btn btn-primary">
          <Plus size={16}/> Add Room
        </Link>
      </div>

      {isLoading ? <div className="spinner"/> : (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="card">
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Price/Night</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Images</th>
                  <th style={{ textAlign:'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:'3rem' }}>
                    No rooms added yet. <Link to="/admin/rooms/new" style={{ color:'var(--gold)' }}>Add first room</Link>
                  </td></tr>
                ) : rooms.map(room => {
                  const img = room.images?.find(i=>i.is_primary) || room.images?.[0];
                  return (
                    <tr key={room.id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                          {img ? (
                            <img src={`/storage/${img.image_path}`} alt={room.name} style={{ width:48, height:48, borderRadius:'var(--radius-sm)', objectFit:'cover', flexShrink:0 }} />
                          ) : (
                            <div style={{ width:48, height:48, borderRadius:'var(--radius-sm)', background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                              <ImageIcon size={18} color="var(--text-muted)"/>
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight:600, color:'var(--text)' }}>{room.name}</div>
                          </div>
                        </div>
                      </td>
                      <td>{room.type}</td>
                      <td style={{ color:'var(--gold)', fontWeight:600 }}>Tsh{room.price_per_night}</td>
                      <td>👥 {room.capacity}</td>
                      <td><span className={`badge ${statusClass(room.status)}`}>{room.status}</span></td>
                      <td>{room.images?.length || 0} photo{room.images?.length !== 1 ? 's' : ''}</td>
                      <td>
                        <div style={{ display:'flex', gap:'0.5rem', justifyContent:'flex-end' }}>
                          <Link to={`/admin/rooms/${room.id}/edit`} className="btn btn-ghost btn-icon" title="Edit">
                            <Edit2 size={15}/>
                          </Link>
                          {deleting === room.id ? (
                            <div style={{ display:'flex', gap:'0.4rem' }}>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteMutation.mutate(room.id)} disabled={deleteMutation.isPending}>Confirm</button>
                              <button className="btn btn-ghost btn-sm" onClick={() => setDeleting(null)}>Cancel</button>
                            </div>
                          ) : (
                            <button className="btn btn-ghost btn-icon" title="Delete" onClick={() => setDeleting(room.id)} style={{ color:'var(--danger)' }}>
                              <Trash2 size={15}/>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
