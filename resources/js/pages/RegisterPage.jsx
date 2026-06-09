import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { UserPlus, Mail, Lock, User, Hotel } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState:{ errors } } = useForm();

  const onSubmit = async ({ name, email, password, password_confirmation }) => {
    setLoading(true);
    try {
      await authRegister(name, email, password, password_confirmation);
      toast.success('Account created! Welcome to Lodge Executive Hotel.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-overlay" />

      <motion.div
        initial={{ opacity:0, y:32, scale:0.97 }}
        animate={{ opacity:1, y:0, scale:1 }}
        transition={{ duration:0.4 }}
        className="auth-card card"
      >
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,var(--gold),var(--gold-dark))', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem' }}>
            <Hotel size={28} color="#0f0e0c" />
          </div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>Create Account</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginTop:'0.3rem' }}>Join Lodge Executive Hotel</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position:'relative' }}>
              <User size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input {...register('name', { required:'Name required' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="John Doe" />
            </div>
            {errors.name && <span className="form-error">{errors.name.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position:'relative' }}>
              <Mail size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input {...register('email', { required:'Email required', pattern:{ value:/^\S+@\S+\.\S+$/, message:'Invalid email' } })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="john@email.com" type="email" />
            </div>
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input {...register('password', { required:'Password required', minLength:{ value:8, message:'Min 8 characters' } })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="••••••••" type="password" />
            </div>
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input {...register('password_confirmation', { required:'Please confirm password', validate: val => val === watch('password') || 'Passwords do not match' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="••••••••" type="password" />
            </div>
            {errors.password_confirmation && <span className="form-error">{errors.password_confirmation.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop:'0.5rem' }}>
            {loading ? 'Creating account...' : <><UserPlus size={16}/> Create Account</>}
          </button>
        </form>

        <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.88rem', marginTop:'1.5rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--gold)', fontWeight:600 }}>Sign in</Link>
        </p>
      </motion.div>

      <style>{`
        .auth-page { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:2rem; position:relative; }
        .auth-bg { position:fixed; inset:0; background:url('https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1400&q=80') center/cover; z-index:-2; }
        .auth-overlay { position:fixed; inset:0; background:rgba(15,14,12,0.88); z-index:-1; }
        .auth-card { width:100%; max-width:440px; padding:2.5rem; position:relative; z-index:1; }
      `}</style>
    </div>
  );
}
