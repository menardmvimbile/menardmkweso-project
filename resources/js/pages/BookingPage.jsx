import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, CalendarDays, User, Mail, Phone, CheckCircle, Loader } from 'lucide-react';
import api from '../api/axios';
import { differenceInDays, format } from 'date-fns';

export default function BookingPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);

  const { register, handleSubmit, formState:{ errors } } = useForm();

  const { data: roomData, isLoading: roomLoading } = useQuery({
    queryKey: ['room-book', roomId],
    queryFn: () => api.get(`/rooms/${roomId}`).then(r => r.data.data),
    enabled: !!roomId,
  });

  const { data: settingsData } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then(r => r.data.data),
  });
  const settings = settingsData || {};

  const excludeDates = [];
  if (roomData?.bookings) {
    roomData.bookings.forEach(b => {
      let start = new Date(b.check_in);
      let end = new Date(b.check_out);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        excludeDates.push(new Date(d));
      }
    });
  }

  const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
  const total  = nights > 0 && roomData ? nights * roomData.price_per_night : 0;

  const mutation = useMutation({
    mutationFn: (formData) => api.post('/bookings', formData),
    onSuccess: (res) => {
      toast.success('Booking submitted successfully!');
      navigate('/booking-confirmation', { state: { booking: res.data.data, room: roomData } });
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    },
  });

  const onSubmit = (data) => {
    if (!checkIn || !checkOut) { toast.error('Please select check-in and check-out dates.'); return; }
    if (nights <= 0) { toast.error('Check-out must be after check-in.'); return; }

    // Check overlap with confirmed bookings
    const hasOverlap = roomData?.bookings?.some(b => {
      const bStart = new Date(b.check_in);
      const bEnd = new Date(b.check_out);
      return (checkIn <= bEnd && checkOut >= bStart);
    });

    if (hasOverlap) {
      toast.error('The selected dates overlap with an already confirmed booking.');
      return;
    }

    mutation.mutate({
      room_id: roomId,
      guest_name: data.guest_name,
      guest_email: data.guest_email,
      guest_phone: data.guest_phone,
      check_in:  format(checkIn, 'yyyy-MM-dd'),
      check_out: format(checkOut, 'yyyy-MM-dd'),
      total_price: total,
      special_requests: data.special_requests,
    });
  };

  if (roomLoading) return <div style={{display:'flex',justifyContent:'center',padding:'4rem'}}><div className="spinner"/></div>;

  const room = roomData;
  const img = room?.images?.find(i=>i.is_primary) || room?.images?.[0];
  const imgUrl = img ? `/storage/${img.image_path}` : 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80';

  return (
    <div style={{ minHeight:'80vh' }}>
      <div className="container section">
        <Link to={roomId ? `/rooms/${roomId}` : '/rooms'} className="btn btn-ghost btn-sm" style={{ marginBottom:'1.5rem' }}>
          <ArrowLeft size={16} /> Back
        </Link>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:'2rem', alignItems:'start' }}>
          {/* Form */}
          <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}>
            <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'clamp(1.6rem,3vw,2.4rem)' }}>
              {settings.booking_page_title || <>Reserve Your <span className="gradient-text">Room</span></>}
            </h1>
            <p style={{ color:'var(--text-muted)', marginTop:'0.5rem' }}>{settings.booking_page_subtitle || 'Complete the form below to submit your booking request.'}</p>
            <div className="gold-divider" style={{ margin:'1.25rem 0', marginLeft:0 }} />

            <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
              {/* Dates */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label className="form-label">Check-In Date</label>
                  <DatePicker
                    selected={checkIn}
                    onChange={date => { setCheckIn(date); if(checkOut && date >= checkOut) setCheckOut(null); }}
                    minDate={new Date()}
                    excludeDates={excludeDates}
                    placeholderText="Select date"
                    className="form-input"
                    dateFormat="dd/MM/yyyy"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Check-Out Date</label>
                  <DatePicker
                    selected={checkOut}
                    onChange={setCheckOut}
                    minDate={checkIn || new Date()}
                    excludeDates={excludeDates}
                    placeholderText="Select date"
                    className="form-input"
                    dateFormat="dd/MM/yyyy"
                  />
                </div>
              </div>

              {nights > 0 && (
                <div className="card" style={{ padding:'0.9rem 1.25rem', background:'rgba(201,168,76,0.08)', border:'1px solid rgba(201,168,76,0.25)' }}>
                  <p style={{ fontSize:'0.88rem', color:'var(--text-muted)' }}>
                    <CalendarDays size={14} style={{ display:'inline', marginRight:'0.3rem', color:'var(--gold)' }} />
                    <strong style={{ color:'var(--gold)' }}>{nights} night{nights>1?'s':''}</strong> × Tsh{room?.price_per_night}/night
                    {' '}= <strong style={{ color:'var(--gold)' }}>Tsh{total}</strong>
                  </p>
                </div>
              )}

              {/* Guest Info */}
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position:'relative' }}>
                  <User size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                  <input {...register('guest_name', { required:'Name is required' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="John Doe" />
                </div>
                {errors.guest_name && <span className="form-error">{errors.guest_name.message}</span>}
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position:'relative' }}>
                    <Mail size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                    <input {...register('guest_email', { pattern:{ value:/^\S+@\S+\.\S+$/, message:'Invalid email' } })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="john@email.com (optional)" />
                  </div>
                  {errors.guest_email && <span className="form-error">{errors.guest_email.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div style={{ position:'relative' }}>
                    <Phone size={16} style={{ position:'absolute', left:'0.9rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
                    <input {...register('guest_phone', { required:'Phone required' })} className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="+1 555 123 4567" />
                  </div>
                  {errors.guest_phone && <span className="form-error">{errors.guest_phone.message}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Special Requests (Optional)</label>
                <textarea {...register('special_requests')} className="form-textarea" placeholder="Any special requirements or preferences..." rows={3} />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={mutation.isPending} style={{ width:'100%' }}>
                {mutation.isPending ? <><Loader size={16} className="spin" /> Submitting...</> : <><CheckCircle size={16} /> Confirm Booking</>}
              </button>
              <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', textAlign:'center' }}>
                Your booking is a request. Our team will confirm within 24 hours.
              </p>
            </form>
          </motion.div>

          {/* Room Summary Sidebar */}
          {room && (
            <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}>
              <div className="card" style={{ position:'sticky', top:'100px' }}>
                <img src={imgUrl} alt={room.name} style={{ width:'100%', height:'200px', objectFit:'cover' }} />
                <div style={{ padding:'1.25rem' }}>
                  <p style={{ fontSize:'0.75rem', color:'var(--gold)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em' }}>{room.type}</p>
                  <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.15rem', marginTop:'0.2rem' }}>{room.name}</h3>
                  <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginTop:'0.4rem' }}>👥 Up to {room.capacity} guests</p>
                  <div style={{ borderTop:'1px solid var(--border)', marginTop:'1rem', paddingTop:'1rem' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem' }}>
                      <span style={{ color:'var(--text-muted)' }}>Per night</span>
                      <span style={{ color:'var(--text)', fontWeight:600 }}>Tsh{room.price_per_night}</span>
                    </div>
                    {nights > 0 && (
                      <>
                        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', marginTop:'0.5rem' }}>
                          <span style={{ color:'var(--text-muted)' }}>Nights</span>
                          <span style={{ color:'var(--text)', fontWeight:600 }}>{nights}</span>
                        </div>
                        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'1rem', marginTop:'0.75rem', paddingTop:'0.75rem', borderTop:'1px solid var(--border)' }}>
                          <span style={{ color:'var(--text)', fontWeight:600 }}>Total</span>
                          <span style={{ color:'var(--gold)', fontWeight:700, fontSize:'1.2rem' }}>Tsh{total}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        .react-datepicker-wrapper { width:100%; }
        .react-datepicker__input-container input { width:100%; }
        .react-datepicker { background:var(--surface) !important; border:1px solid var(--border) !important; font-family:Inter,sans-serif !important; }
        .react-datepicker__header { background:var(--deep) !important; border-bottom:1px solid var(--border) !important; }
        .react-datepicker__current-month, .react-datepicker__day-name { color:var(--text) !important; }
        .react-datepicker__day { color:var(--text-muted) !important; }
        .react-datepicker__day:hover { background:rgba(201,168,76,0.2) !important; }
        .react-datepicker__day--selected { background:var(--gold) !important; color:#0f0e0c !important; }
        @media(max-width:768px) { form ~ div { display:none; } }
      `}</style>
    </div>
  );
}
