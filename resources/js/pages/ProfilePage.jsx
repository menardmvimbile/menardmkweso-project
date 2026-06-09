import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { User, Lock, Loader, Mail, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const profileForm = useForm({ defaultValues: { name: user?.name, email: user?.email } });
  const passwordForm = useForm();

  const updateProfileMutation = useMutation({
    mutationFn: (data) => api.put('/auth/profile', data).then(r => r.data),
    onSuccess: (data) => {
      toast.success('Profile updated!');
      setUser(data.user);
      localStorage.setItem('user', JSON.stringify(data.user));
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update profile.'),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => api.post('/auth/change-password', data),
    onSuccess: () => {
      toast.success('Password updated!');
      passwordForm.reset();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update password.'),
  });

  return (
    <div style={{ minHeight:'80vh' }} className="container section">
      <div style={{ maxWidth:'800px', margin:'0 auto' }}>
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'2.2rem' }}>Account Settings</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.5rem' }}>Manage your profile information and security settings.</p>
          <div className="gold-divider" style={{ margin:'1.5rem 0', marginLeft:0 }} />
        </motion.div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem' }}>
          {/* Profile Details */}
          <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.1 }}>
            <div className="card" style={{ padding:'2rem' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                <User size={20} color="var(--gold)" />
                <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem' }}>Personal Info</h2>
              </div>

              <form onSubmit={profileForm.handleSubmit((data) => updateProfileMutation.mutate(data))} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input {...profileForm.register('name', { required:'Name is required' })} className="form-input" />
                  {profileForm.formState.errors.name && <span className="form-error">{profileForm.formState.errors.name.message}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input {...profileForm.register('email', { required:'Email is required' })} className="form-input" />
                  {profileForm.formState.errors.email && <span className="form-error">{profileForm.formState.errors.email.message}</span>}
                </div>

                <button type="submit" className="btn btn-primary" disabled={updateProfileMutation.isPending}>
                  {updateProfileMutation.isPending ? <><Loader size={16} className="spin" /> Updating...</> : 'Save Changes'}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Security */}
          <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.2 }}>
            <div className="card" style={{ padding:'2rem' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
                <Lock size={20} color="var(--gold)" />
                <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem' }}>Security</h2>
              </div>

              <form onSubmit={passwordForm.handleSubmit((data) => changePasswordMutation.mutate(data))} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input type="password" {...passwordForm.register('current_password', { required:'Required' })} className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" {...passwordForm.register('new_password', { required:'Required', minLength:8 })} className="form-input" />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" {...passwordForm.register('new_password_confirmation', { required:'Required' })} className="form-input" />
                </div>

                <button type="submit" className="btn btn-outline" disabled={changePasswordMutation.isPending}>
                  {changePasswordMutation.isPending ? <><Loader size={16} className="spin" /> Updating...</> : 'Change Password'}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
