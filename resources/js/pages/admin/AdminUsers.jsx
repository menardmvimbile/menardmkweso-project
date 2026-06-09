import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, Shield, Mail, Lock, User, Loader, Key, X } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

function ResetPasswordModal({ user, onClose }) {
  const { register, handleSubmit, formState:{ errors } } = useForm();
  
  const mutation = useMutation({
    mutationFn: (data) => api.post(`/users/${user.id}/reset-password`, data),
    onSuccess: () => {
      toast.success(`Password for ${user.name} reset!`);
      onClose();
    },
    onError: () => toast.error('Failed to reset password.'),
  });

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <motion.div initial={{ scale:0.9, opacity:0 }} animate={{ scale:1, opacity:1 }} className="card" style={{ maxWidth:'400px', width:'100%', padding:'2rem', position:'relative' }}>
        <button onClick={onClose} style={{ position:'absolute', top:'1rem', right:'1rem', background:'none', color:'var(--text-muted)' }}><X size={20}/></button>
        <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.4rem', marginBottom:'0.5rem' }}>Reset Password</h2>
        <p style={{ color:'var(--text-muted)', fontSize:'0.88rem', marginBottom:'1.5rem' }}>Set a new password for <strong>{user.name}</strong></p>
        
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input {...register('password', { required:'Required', minLength:8 })} type="password" placeholder="Min 8 characters" className="form-input" autoFocus />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending}>
            {mutation.isPending ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminUsers() {
  const { isSuperAdmin } = useAuth();
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState:{ errors } } = useForm();
  const [deleting, setDeleting] = useState(null);
  const [resetting, setResetting] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/users').then(r => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/users', data),
    onSuccess: () => {
      toast.success('User created successfully!');
      qc.invalidateQueries(['admin-users']);
      reset();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create user.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => {
      toast.success('User deleted.');
      qc.invalidateQueries(['admin-users']);
      setDeleting(null);
    },
    onError: () => toast.error('Delete failed.'),
  });

  const onSubmit = (data) => createMutation.mutate(data);

  const users = data?.data || [];

  return (
    <div>
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>User Management</h1>
        <p style={{ color:'var(--text-muted)', marginTop:'0.2rem' }}>Manage administrative and staff accounts</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 400px', gap:'2rem', alignItems:'start' }}>
        {/* User List */}
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="card">
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th style={{ textAlign:'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={4} style={{ textAlign:'center', padding:'2rem' }}><div className="spinner" style={{ margin:'0 auto' }}/></td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign:'center', color:'var(--text-muted)', padding:'2rem' }}>No users found.</td></tr>
                ) : users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight:600, color:'var(--text)' }}>{u.name}</div>
                      <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td><span className="badge badge-info" style={{ textTransform:'capitalize' }}>{u.role}</span></td>
                    <td style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign:'right' }}>
                      <div style={{ display:'flex', gap:'0.3rem', justifyContent:'flex-end' }}>
                        <button className="btn btn-ghost btn-icon" onClick={() => setResetting(u)} title="Reset Password" style={{ color:'var(--gold)' }}>
                          <Key size={15} />
                        </button>
                        
                        {deleting === u.id ? (
                          <div style={{ display:'flex', gap:'0.4rem' }}>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteMutation.mutate(u.id)} disabled={deleteMutation.isPending}>Confirm</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setDeleting(null)}>Cancel</button>
                          </div>
                        ) : (
                          <button className="btn btn-ghost btn-icon" onClick={() => setDeleting(u.id)} style={{ color:'var(--danger)' }} title="Delete">
                            <Trash2 size={15} />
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

        {/* Create Form */}
        <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.1 }} className="card" style={{ padding:'2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
            <UserPlus size={20} color="var(--gold)" />
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem' }}>Create New Account</h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <div style={{ position:'relative' }}>
                <User size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                <input {...register('name',{ required:'Name required' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Full Name" />
              </div>
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position:'relative' }}>
                <Mail size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                <input {...register('email',{ required:'Email required' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="email@example.com" />
              </div>
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <Lock size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                <input {...register('password',{ required:'Password required', minLength:8 })} className="form-input" style={{ paddingLeft:'2.5rem' }} type="password" placeholder="••••••••" />
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Role</label>
              <div style={{ position:'relative' }}>
                <Shield size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                <select {...register('role',{ required:'Role required' })} className="form-select" style={{ paddingLeft:'2.5rem' }}>
                  {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="accountant">Accountant</option>
                  <option value="cashier">Cashier</option>
                  <option value="client">Client</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? <><Loader size={16} className="spin"/> Creating...</> : 'Create User'}
            </button>
          </form>
        </motion.div>
      </div>

      <AnimatePresence>
        {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
      </AnimatePresence>
    </div>
  );
}
