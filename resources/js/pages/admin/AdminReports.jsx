import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, DollarSign, Calendar, Award, ArrowUpRight, ArrowDownRight, Download, Filter, PieChart, CreditCard } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const stagger = { show: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function AdminReports() {
  const [startDate, setStartDate] = useState(new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [isDownloading, setIsDownloading] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-reports', startDate, endDate],
    queryFn: () => api.get(`/reports/bookings?start_date=${startDate}&end_date=${endDate}`).then(r => r.data),
  });

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await api.get(`/reports/download?start_date=${startDate}&end_date=${endDate}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `lodge-report-${startDate}-to-${endDate}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!');
    } catch (err) {
      toast.error('Failed to download report.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) return <div className="spinner" style={{ margin:'4rem auto' }}/>;

  const { status_distribution = [], revenue_history = [], popular_rooms = [], general = {}, payment_methods = [], expense_categories = [], recent_bookings = [] } = data || {};

  const maxRevenue = Math.max(...revenue_history.map(r => r.total), 1);
  const maxBookings = Math.max(...status_distribution.map(s => s.count), 1);

  return (
    <div style={{ paddingBottom:'3rem' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'2rem', flexWrap:'wrap', gap:'1.5rem' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'2rem' }}>Performance Reports</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.2rem' }}>Comprehensive analysis of bookings, revenue, and room popularity</p>
        </div>

        <div style={{ display:'flex', gap:'0.75rem', alignItems:'flex-end', background:'var(--surface)', padding:'1rem', borderRadius:'var(--radius)', border:'1px solid var(--border)', flexWrap:'wrap' }}>
          <div className="form-group" style={{ margin:0 }}>
            <label className="form-label" style={{ fontSize:'0.7rem', marginBottom:'0.3rem' }}>From</label>
            <input type="date" className="form-input" style={{ padding:'0.4rem 0.6rem', fontSize:'0.85rem' }} value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ margin:0 }}>
            <label className="form-label" style={{ fontSize:'0.7rem', marginBottom:'0.3rem' }}>To</label>
            <input type="date" className="form-input" style={{ padding:'0.4rem 0.6rem', fontSize:'0.85rem' }} value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleDownload} disabled={isDownloading} style={{ height:'38px' }}>
            {isDownloading ? <div className="spinner-xs" /> : <><Download size={16}/> PDF</>}
          </button>
        </div>
      </div>

      <motion.div initial="hidden" animate="show" variants={stagger} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'1.5rem', marginBottom:'2.5rem' }}>
        <StatCard icon={<DollarSign/>} label="Total Revenue" value={`Tsh${general.total_revenue}`} sub="Confirmed bookings" color="var(--success)" />
        <StatCard icon={<Calendar/>} label="Total Bookings" value={general.total_bookings} sub="Across all time" color="var(--info)" />
        <StatCard icon={<Award/>} label="Avg. Order Value" value={`Tsh${Math.round(general.avg_booking_value)}`} sub="Per confirmed stay" color="var(--gold)" />
        <StatCard icon={<TrendingUp/>} label="Occupancy Rate" value={`${general.occupancy_rate}%`} sub="Period over period" color="var(--gold-light)" trend={general.occupancy_change >= 0 ? 'up' : 'down'} />
        <StatCard icon={<CreditCard/>} label="Net Income" value={`Tsh${general.net_income}`} sub="Revenue - Expenses" color="var(--gold)" />
      </motion.div>

      <div style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:'2rem', alignItems:'start' }}>
        {/* Revenue History Chart (CSS Bar Chart) */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ padding:'2rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', marginBottom:'2rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <TrendingUp size={20} color="var(--gold)"/> Monthly Revenue (Tsh)
          </h2>
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', height:'200px', gap:'0.75rem', paddingBottom:'2rem' }}>
            {revenue_history.length === 0 ? (
                <p style={{ color:'var(--text-muted)', width:'100%', textAlign:'center' }}>No revenue data yet.</p>
            ) : revenue_history.slice().reverse().map((r, i) => (
              <div key={r.month} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'0.5rem' }}>
                <motion.div 
                  initial={{ height:0 }} animate={{ height: `${(r.total / maxRevenue) * 100}%` }}
                  style={{ width:'100%', background:'linear-gradient(to top, var(--gold-dark), var(--gold))', borderRadius:'4px 4px 0 0', position:'relative' }}
                  title={`${r.month}: Tsh${r.total}`}
                />
                <span style={{ fontSize:'0.65rem', color:'var(--text-muted)', transform:'rotate(-45deg)', marginTop:'0.5rem', whiteSpace:'nowrap' }}>{r.month}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Booking Distribution */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ padding:'2rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
            <BarChart3 size={20} color="var(--gold)"/> Booking Status
          </h2>
          <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            {status_distribution.map(s => (
              <div key={s.status} style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem' }}>
                  <span style={{ textTransform:'capitalize', fontWeight:600 }}>{s.status}</span>
                  <span style={{ color:'var(--text-muted)' }}>{s.count} bookings</span>
                </div>
                <div style={{ height:8, background:'var(--surface-2)', borderRadius:4, overflow:'hidden' }}>
                  <motion.div 
                    initial={{ width:0 }} animate={{ width: `${(s.count / maxBookings) * 100}%` }}
                    style={{ height:'100%', background: getStatusColor(s.status) }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Popular Rooms Table */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ padding:'1.5rem 2rem', borderBottom:'1px solid var(--border)' }}>
            <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
              <Award size={20} color="var(--gold)"/> Most Popular Accommodations
            </h2>
          </div>
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>Room Name</th>
                  <th>Type</th>
                  <th>Total Bookings</th>
                  <th>Conversion</th>
                  <th style={{ textAlign:'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {popular_rooms.map(room => (
                  <tr key={room.id}>
                    <td style={{ fontWeight:600, color:'var(--text)' }}>{room.name}</td>
                    <td style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{room.type}</td>
                    <td style={{ fontWeight:700, color:'var(--gold)' }}>{room.bookings_count}</td>
                    <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                            <div style={{ width:60, height:6, background:'var(--surface-2)', borderRadius:3, overflow:'hidden' }}>
                                <div style={{ width:`${Math.min(room.bookings_count * 10, 100)}%`, height:'100%', background:'var(--gold)' }} />
                            </div>
                            <span style={{ fontSize:'0.75rem' }}>{Math.min(room.bookings_count * 10, 100)}%</span>
                        </div>
                    </td>
                    <td style={{ textAlign:'right' }}><span className="badge badge-success">High Demand</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Payment Methods Breakdown */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ marginTop:'2rem', padding:'1.5rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', marginBottom:'1rem' }}>Payment Methods</h2>
          <table className="table-wrapper" style={{ width:'100%' }}>
            <thead>
              <tr>
                <th>Method</th>
                <th>Count</th>
                <th style={{ textAlign:'right' }}>Total Amount (Tsh)</th>
              </tr>
            </thead>
            <tbody>
              {payment_methods.map(m => (
                <tr key={m.payment_method}>
                  <td>{m.payment_method.replace('_', ' ')}</td>
                  <td>{m.count}</td>
                  <td style={{ textAlign:'right' }}>{m.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Expense Categories Breakdown */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ marginTop:'2rem', padding:'1.5rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', marginBottom:'1rem' }}>Expense Categories</h2>
          <table className="table-wrapper" style={{ width:'100%' }}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Count</th>
                <th style={{ textAlign:'right' }}>Total (Tsh)</th>
              </tr>
            </thead>
            <tbody>
              {expense_categories.map(e => (
                <tr key={e.category}>
                  <td>{e.category}</td>
                  <td>{e.count}</td>
                  <td style={{ textAlign:'right' }}>{e.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Recent Bookings */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" className="card" style={{ marginTop:'2rem', padding:'1.5rem' }}>
          <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.25rem', marginBottom:'1rem' }}>Recent Bookings</h2>
          <table className="table-wrapper" style={{ width:'100%' }}>
            <thead>
              <tr>
                <th>#</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Stay</th>
                <th>Status</th>
                <th style={{ textAlign:'right' }}>Total (Tsh)</th>
              </tr>
            </thead>
            <tbody>
              {recent_bookings.map(b => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.guest_name}</td>
                  <td>{b.room?.name || 'N/A'}</td>
                  <td>{`${b.check_in} → ${b.check_out}`}</td>
                  <td>{b.status}</td>
                  <td style={{ textAlign:'right' }}>{b.total_price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, trend }) {
  return (
    <div className="card" style={{ padding:'1.5rem', display:'flex', flexDirection:'column', gap:'0.5rem', borderLeft:`4px solid ${color}` }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <div style={{ color:'var(--text-muted)' }}>{icon}</div>
        {trend && (
          <span style={{ fontSize:'0.75rem', fontWeight:700, color: trend === 'up' ? 'var(--success)' : 'var(--danger)', display:'flex', alignItems:'center', gap:'0.2rem' }}>
            {trend === 'up' ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {trend === 'up' ? '+12%' : '-5%'}
          </span>
        )}
      </div>
      <div style={{ marginTop:'0.5rem' }}>
        <div style={{ fontSize:'1.6rem', fontWeight:800, fontFamily:'Playfair Display,serif', color:'var(--text)' }}>{value}</div>
        <div style={{ fontSize:'0.85rem', fontWeight:600, color:'var(--text-muted)', marginTop:'0.2rem' }}>{label}</div>
      </div>
      <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', borderTop:'1px solid var(--border)', paddingTop:'0.5rem', marginTop:'0.5rem' }}>
        {sub}
      </div>
    </div>
  );
}

function getStatusColor(status) {
  switch(status) {
    case 'confirmed': return 'var(--success)';
    case 'pending': return 'var(--info)';
    case 'cancelled': return 'var(--danger)';
    default: return 'var(--gold)';
  }
}
