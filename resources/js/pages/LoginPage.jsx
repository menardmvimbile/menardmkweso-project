import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { LogIn, Mail, Lock, Eye, EyeOff, Hotel, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, formState:{ errors } } = useForm();

  const onSubmit = async ({ email, password }) => {
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      const isStaff = ['super_admin','admin','manager','accountant','cashier'].includes(user.role);
      navigate(isStaff ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root">
      {/* Left panel — branding */}
      <div className="auth-left">
        <div className="auth-left__bg" />
        <div className="auth-left__overlay" />
        <div className="auth-left__content">
          <motion.div initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.6 }}>
            <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', marginBottom:'2rem' }}>
              <div style={{
                width:44, height:44, borderRadius:12,
                background:'linear-gradient(135deg,var(--gold),var(--gold-dark))',
                display:'flex', alignItems:'center', justifyContent:'center',
                boxShadow:'0 4px 16px rgba(184,136,42,0.4)',
              }}>
                <Hotel size={22} color="#06050a" />
              </div>
              <span style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem', fontWeight:700, color:'#fff' }}>
                Mango Lodge
              </span>
            </div>

            <h1 style={{
              fontFamily:'Playfair Display,serif',
              fontSize:'clamp(2rem,4vw,3rem)',
              color:'#fff', fontWeight:800, lineHeight:1.15,
              marginBottom:'1.25rem',
            }}>
              Your home away<br />
              <span style={{ color:'var(--gold)' }}>from home.</span>
            </h1>

            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'1rem', lineHeight:1.7, maxWidth:'340px' }}>
              Premium lodge management made simple. Access bookings, reports, and settings all in one place.
            </p>

            <div className="auth-left__features">
              {['Real-time booking management','Guest payment tracking','Financial reports & analytics'].map(f => (
                <div key={f} style={{ display:'flex', alignItems:'center', gap:'0.55rem' }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--gold)', flexShrink:0 }} />
                  <span style={{ color:'rgba(255,255,255,0.75)', fontSize:'0.88rem' }}>{f}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="auth-right">
        <motion.div
          className="auth-card"
          initial={{ opacity:0, y:24, scale:0.98 }}
          animate={{ opacity:1, y:0, scale:1 }}
          transition={{ duration:0.4, delay:0.1 }}
        >
          {/* Back to site */}
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={14} /> Back to website
          </Link>

          {/* Header */}
          <div style={{ marginBottom:'2rem' }}>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'0.4rem',
              background:'rgba(212,175,55,0.1)', border:'1px solid rgba(212,175,55,0.22)',
              borderRadius:'100px', padding:'0.3rem 0.75rem', marginBottom:'1rem',
              fontSize:'0.74rem', fontWeight:700, color:'var(--gold)', letterSpacing:'0.06em',
            }}>
              <Sparkles size={12} /> STAFF PORTAL
            </div>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.9rem', fontWeight:800 }}>
              Welcome back
            </h2>
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginTop:'0.35rem' }}>
              Sign in to your Lodge Executive account
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position:'relative' }}>
                <Mail size={15} style={{ position:'absolute', left:'0.9rem', top:'50%',
                                         transform:'translateY(-50%)', color:'var(--text-muted)', pointerEvents:'none' }} />
                <input
                  {...register('email', { required:'Email is required', pattern:{ value:/^\S+@\S+\.\S+$/, message:'Invalid email' } })}
                  className="form-input"
                  style={{ paddingLeft:'2.4rem' }}
                  placeholder="admin@lodge.com"
                  type="email"
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <Lock size={15} style={{ position:'absolute', left:'0.9rem', top:'50%',
                                          transform:'translateY(-50%)', color:'var(--text-muted)', pointerEvents:'none' }} />
                <input
                  {...register('password', { required:'Password is required', minLength:{ value:6, message:'Min 6 characters' } })}
                  className="form-input"
                  style={{ paddingLeft:'2.4rem', paddingRight:'2.8rem' }}
                  placeholder="••••••••"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position:'absolute', right:'0.9rem', top:'50%', transform:'translateY(-50%)',
                           background:'none', color:'var(--text-muted)', padding:0, lineHeight:0 }}
                >
                  {showPass ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop:'0.5rem', width:'100%', padding:'0.85rem', fontSize:'0.95rem' }}
            >
              {loading
                ? <><span className="spinner-sm" style={{ borderTopColor:'#06050a' }} /> Signing in…</>
                : <><LogIn size={16}/> Sign In</>
              }
            </button>
          </form>

          <div style={{ marginTop:'1.75rem', padding:'0.9rem 1rem', borderRadius:'var(--radius-sm)',
                        background:'rgba(212,175,55,0.07)', border:'1px solid rgba(212,175,55,0.18)',
                        fontSize:'0.8rem', color:'var(--text-muted)' }}>
            <strong style={{ color:'var(--gold)' }}>Demo credentials:</strong>{' '}
            admin@lodge.com / password
          </div>

          <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.84rem', marginTop:'1.25rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'var(--gold)', fontWeight:700 }}>Register here</Link>
          </p>
        </motion.div>
      </div>

      <style>{`
        .auth-root {
          min-height:100vh; display:flex;
        }

        /* Left branding panel */
        .auth-left {
          position:relative; width:45%; display:flex; align-items:center; overflow:hidden;
        }
        .auth-left__bg {
          position:absolute; inset:0;
          background:url('https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80') center/cover;
        }
        .auth-left__overlay {
          position:absolute; inset:0;
          background:linear-gradient(160deg,rgba(8,9,11,0.88) 0%,rgba(20,16,10,0.75) 60%,rgba(30,20,8,0.80) 100%);
        }
        .auth-left__content {
          position:relative; z-index:1; padding:3rem;
        }
        .auth-left__features {
          display:flex; flex-direction:column; gap:0.65rem; margin-top:2rem;
        }

        /* Right form panel */
        .auth-right {
          flex:1; display:flex; align-items:center; justify-content:center;
          padding:2rem; background:var(--charcoal);
        }
        .auth-card {
          width:100%; max-width:420px;
        }
        .auth-back-link {
          display:inline-flex; align-items:center; gap:0.4rem;
          color:var(--text-muted); font-size:0.82rem; font-weight:600;
          transition:color var(--transition); margin-bottom:2rem;
          text-decoration:none;
        }
        .auth-back-link:hover { color:var(--gold); }

        @media (max-width:768px) {
          .auth-left { display:none; }
          .auth-root { background:var(--charcoal); }
          .auth-right { padding:1.5rem; align-items:flex-start; padding-top:3rem; }
        }
      `}</style>
    </div>
  );
}
