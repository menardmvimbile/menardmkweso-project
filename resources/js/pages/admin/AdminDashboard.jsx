import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BedDouble, CalendarCheck, Newspaper, TrendingUp, Clock,
  CheckCircle, XCircle, Users, Globe, ArrowRight, Activity
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const fadeUp = { hidden:{opacity:0,y:18}, show:{opacity:1,y:0,transition:{duration:0.4}} };
const stagger = { show:{ transition:{ staggerChildren:0.08 } } };

function StatCard({ icon, label, value, color, sub, linkTo }) {
  const inner = (
    <motion.div variants={fadeUp} className="card"
      style={{ padding:'1.5rem', cursor: linkTo ? 'pointer' : 'default', position:'relative', overflow:'visible' }}
    >
      {/* Accent glow */}
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:'3px',
        background:`linear-gradient(90deg, ${color}88, ${color}22)`,
        borderRadius:'16px 16px 0 0',
      }} />
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ fontSize:'0.72rem', color:'var(--text-muted)', fontWeight:700,
                      textTransform:'uppercase', letterSpacing:'0.09em' }}>{label}</p>
          <p style={{ fontFamily:'Playfair Display,serif', fontSize:'2rem', fontWeight:800,
                      color, marginTop:'0.35rem', lineHeight:1 }}>{value}</p>
          {sub && <p style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginTop:'0.4rem' }}>{sub}</p>}
        </div>
        <div style={{
          width:46, height:46, borderRadius:12,
          background:`${color}18`,
          display:'flex', alignItems:'center', justifyContent:'center',
          color, flexShrink:0,
          boxShadow:`0 4px 12px ${color}18`,
        }}>
          {icon}
        </div>
      </div>
      {linkTo && (
        <div style={{ display:'flex', alignItems:'center', gap:'0.3rem', marginTop:'1rem',
                      fontSize:'0.76rem', color:'var(--text-muted)', fontWeight:600 }}>
          View all <ArrowRight size={12} />
        </div>
      )}
    </motion.div>
  );
  return linkTo ? <Link to={linkTo} style={{ textDecoration:'none', display:'block' }}>{inner}</Link> : inner;
}

function StatusDot({ active }) {
  return (
    <span style={{
      display:'inline-block', width:9, height:9, borderRadius:'50%',
      background: active ? 'var(--success)' : 'var(--danger)',
      boxShadow: active ? '0 0 0 3px rgba(16,185,129,0.2)' : '0 0 0 3px rgba(239,68,68,0.2)',
      animation: 'pulse-glow 2.5s ease infinite',
    }} />
  );
}

const statusClass = (s) => ({ confirmed:'badge-success', pending:'badge-warning', cancelled:'badge-danger' }[s] || 'badge-info');
const statusIcon  = (s) => ({
  confirmed: <CheckCircle size={13}/>,
  pending:   <Clock size={13}/>,
  cancelled: <XCircle size={13}/>,
}[s] || null);

export default function AdminDashboard() {
  const { isSuperAdmin } = useAuth();
  const { data: statsData }    = useQuery({ queryKey:['admin-stats'],    queryFn:()=>api.get('/dashboard/stats').then(r=>r.data) });
  const { data: bookingsData } = useQuery({ queryKey:['admin-bookings-recent'], queryFn:()=>api.get('/bookings?limit=5').then(r=>r.data) });

  const stats          = statsData || {};
  const recentBookings = bookingsData?.data?.slice(0,5) || [];
  const isLive         = stats.website_maintenance_mode !== 'active';

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity:0, y:-12 }} animate={{ opacity:1, y:0 }}
        style={{ marginBottom:'1.75rem' }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', marginBottom:'0.25rem' }}>
          <Activity size={20} style={{ color:'var(--gold)' }} />
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.75rem' }}>Dashboard</h1>
        </div>
        <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>
          Live overview of Lodge Executive Hotel operations
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div className="grid-4" initial="hidden" animate="show" variants={stagger} style={{ marginBottom:'1.5rem' }}>
        <StatCard
          icon={<BedDouble size={21}/>}
          label="Total Rooms"
          value={stats.total_rooms ?? '—'}
          color="var(--gold)"
          sub={`${stats.available_rooms ?? 0} available now`}
          linkTo="/admin/rooms"
        />
        <StatCard
          icon={<CalendarCheck size={21}/>}
          label="Total Bookings"
          value={stats.total_bookings ?? '—'}
          color="var(--info)"
          sub={`${stats.pending_bookings ?? 0} awaiting review`}
          linkTo="/admin/bookings"
        />
        <StatCard
          icon={<TrendingUp size={21}/>}
          label="Revenue"
          value={`Tsh${(stats.total_revenue ?? 0).toLocaleString()}`}
          color="var(--success)"
          sub="From confirmed bookings"
        />
        <StatCard
          icon={<Newspaper size={21}/>}
          label="News Articles"
          value={stats.total_news ?? '—'}
          color="var(--gold-light)"
          sub="Published"
          linkTo="/admin/news"
        />
      </motion.div>

      {/* Visitor count + Website status */}
      <motion.div
        className={isSuperAdmin ? 'grid-2' : ''}
        initial="hidden" animate="show" variants={stagger}
        style={{ marginBottom:'2rem', maxWidth: isSuperAdmin ? 'none' : '480px' }}
      >
        <motion.div variants={fadeUp} className="card" style={{ padding:'1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <p style={{ fontSize:'0.72rem', color:'var(--text-muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.09em' }}>
              Total Visitors
            </p>
            <p style={{ fontFamily:'Playfair Display,serif', fontSize:'2rem', fontWeight:800, color:'var(--gold)', marginTop:'0.35rem' }}>
              {(stats.visitor_count ?? 0).toLocaleString()}
            </p>
            <p style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginTop:'0.3rem' }}>Unique session counts</p>
          </div>
          <div style={{ width:46, height:46, borderRadius:12, background:'rgba(212,175,55,0.1)',
                        display:'flex', alignItems:'center', justifyContent:'center', color:'var(--gold)' }}>
            <Users size={21}/>
          </div>
        </motion.div>

        {isSuperAdmin && (
          <motion.div variants={fadeUp} className="card" style={{ padding:'1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <p style={{ fontSize:'0.72rem', color:'var(--text-muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.09em' }}>
                Website Status
              </p>
              <div style={{ display:'flex', alignItems:'center', gap:'0.55rem', marginTop:'0.55rem' }}>
                <StatusDot active={isLive} />
                <span style={{ fontFamily:'Playfair Display,serif', fontSize:'1.35rem', fontWeight:700,
                               color: isLive ? 'var(--success)' : 'var(--danger)' }}>
                  {isLive ? 'Live & Online' : 'Maintenance Mode'}
                </span>
              </div>
              <p style={{ fontSize:'0.76rem', color:'var(--text-muted)', marginTop:'0.4rem' }}>
                <Link to="/admin/settings" style={{ color:'var(--gold)', fontWeight:600 }}>
                  Toggle in Settings →
                </Link>
              </p>
            </div>
            <div style={{ width:46, height:46, borderRadius:12,
                          background: isLive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          color: isLive ? 'var(--success)' : 'var(--danger)' }}>
              <Globe size={21}/>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Recent Bookings */}
      <motion.div className="card" initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}>
        <div style={{ padding:'1.1rem 1.5rem', borderBottom:'1px solid var(--border)',
                      display:'flex', justifyContent:'space-between', alignItems:'center',
                      background:'linear-gradient(135deg,rgba(212,175,55,0.04),transparent)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <CalendarCheck size={17} style={{ color:'var(--gold)' }} />
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.1rem' }}>Recent Bookings</h2>
          </div>
          <Link to="/admin/bookings" className="btn btn-ghost btn-sm">View All <ArrowRight size={13}/></Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="empty-state" style={{ padding:'3rem' }}>
            <CalendarCheck size={36} style={{ color:'var(--text-muted)', opacity:0.3 }} />
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>No bookings yet</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map(b => (
                  <tr key={b.id}>
                    <td>
                      <div style={{ fontWeight:700, color:'var(--text)', fontSize:'0.88rem' }}>{b.guest_name}</div>
                      <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{b.guest_email}</div>
                    </td>
                    <td style={{ fontWeight:500 }}>{b.room?.name || `Room #${b.room_id}`}</td>
                    <td style={{ fontSize:'0.86rem' }}>{b.check_in}</td>
                    <td style={{ fontSize:'0.86rem' }}>{b.check_out}</td>
                    <td><span style={{ color:'var(--gold)', fontWeight:700, fontSize:'0.9rem' }}>Tsh{Number(b.total_price).toLocaleString()}</span></td>
                    <td>
                      <span className={`badge ${statusClass(b.status)}`}>
                        {statusIcon(b.status)} {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}
