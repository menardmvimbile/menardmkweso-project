import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, User, Mail, Phone, Home, BedDouble } from 'lucide-react';

export default function BookingConfirmationPage() {
  const { state } = useLocation();
  const { booking, room } = state || {};

  if (!booking) return (
    <div style={{ textAlign:'center', padding:'4rem', minHeight:'60vh' }}>
      <h2>No booking information found.</h2>
      <Link to="/" className="btn btn-primary" style={{ marginTop:'1rem' }}>Go Home</Link>
    </div>
  );

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      <motion.div
        initial={{ opacity:0, scale:0.9, y:24 }}
        animate={{ opacity:1, scale:1, y:0 }}
        transition={{ duration:0.5, ease:'easeOut' }}
        className="card"
        style={{ maxWidth:'560px', width:'100%', padding:'2.5rem', textAlign:'center' }}
      >
        {/* Icon */}
        <motion.div
          initial={{ scale:0 }}
          animate={{ scale:1 }}
          transition={{ delay:0.3, type:'spring', stiffness:200 }}
          style={{ width:80, height:80, borderRadius:'50%', background:'rgba(82,192,120,0.15)', border:'2px solid rgba(82,192,120,0.4)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1.5rem' }}
        >
          <CheckCircle size={40} color="var(--success)" />
        </motion.div>

        <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>Booking Received!</h1>
        <p style={{ color:'var(--text-muted)', marginTop:'0.5rem', lineHeight:1.7 }}>
          Thank you for choosing Lodge Executive Hotel. We've received your booking request and our team will confirm within 24 hours.
        </p>

        <div className="gold-divider" style={{ margin:'1.5rem auto' }} />

        {/* Details */}
        <div style={{ background:'var(--surface)', borderRadius:'var(--radius-sm)', padding:'1.25rem', textAlign:'left', display:'flex', flexDirection:'column', gap:'0.75rem' }}>
          {[
            { icon:<User size={15}/>,     label:'Guest',    value:booking.guest_name },
            { icon:<Mail size={15}/>,     label:'Email',    value:booking.guest_email },
            { icon:<Phone size={15}/>,    label:'Phone',    value:booking.guest_phone },
            { icon:<BedDouble size={15}/>, label:'Room',   value:room?.name || `Room #${booking.room_id}` },
            { icon:<Calendar size={15}/>, label:'Check-In', value:booking.check_in },
            { icon:<Calendar size={15}/>, label:'Check-Out',value:booking.check_out },
          ].map(({ icon, label, value }) => (
            <div key={label} style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
              <span style={{ color:'var(--gold)', flexShrink:0 }}>{icon}</span>
              <span style={{ fontSize:'0.85rem', color:'var(--text-muted)', minWidth:70 }}>{label}</span>
              <span style={{ fontSize:'0.92rem', fontWeight:600 }}>{value}</span>
            </div>
          ))}
          <div style={{ borderTop:'1px solid var(--border)', paddingTop:'0.75rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontWeight:600, color:'var(--text)' }}>Total Amount</span>
            <span style={{ fontSize:'1.3rem', fontWeight:700, color:'var(--gold)' }}>Tsh{booking.total_price}</span>
          </div>
        </div>

        <span className="badge badge-warning" style={{ marginTop:'1.25rem' }}>Status: {booking.status}</span>

        <div style={{ display:'flex', gap:'1rem', marginTop:'1.5rem', justifyContent:'center', flexWrap:'wrap' }}>
          <Link to="/" className="btn btn-ghost"><Home size={16}/> Home</Link>
          <Link to="/rooms" className="btn btn-primary"><BedDouble size={16}/> Browse Rooms</Link>
        </div>
      </motion.div>
    </div>
  );
}
