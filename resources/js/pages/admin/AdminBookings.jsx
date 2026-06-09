import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { CheckCircle, Clock, XCircle, Filter, Plus, Coins, X, Calendar, User, Mail, Phone, CreditCard, ChevronDown } from 'lucide-react';
import api from '../../api/axios';

const STATUS_OPTIONS = ['all','pending','confirmed','cancelled'];

const statusClass = (s) => ({ confirmed:'badge-success', pending:'badge-warning', cancelled:'badge-danger' }[s] || 'badge-info');
const statusIcon  = (s) => ({ confirmed:<CheckCircle size={13}/>, pending:<Clock size={13}/>, cancelled:<XCircle size={13}/> }[s] || null);

function WalkInBookingModal({ rooms, onClose }) {
  const qc = useQueryClient();
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      room_id: '',
      guest_name: '',
      guest_email: '',
      guest_phone: '',
      check_in: '',
      check_out: '',
      total_price: 0,
      special_requests: '',
      record_payment: false,
      payment_method: 'cash',
      payment_amount: '',
      transaction_reference: '',
    }
  });

  const selectedRoomId = watch('room_id');
  const checkInDate = watch('check_in');
  const checkOutDate = watch('check_out');
  const recordPayment = watch('record_payment');

  const selectedRoom = rooms.find(r => r.id === parseInt(selectedRoomId));

  // Calculate total price based on dates and selected room
  let nights = 0;
  let calculatedTotal = 0;
  if (selectedRoom && checkInDate && checkOutDate) {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diffTime = end.getTime() - start.getTime();
    nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (nights > 0) {
      calculatedTotal = nights * selectedRoom.price_per_night;
    }
  }

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/bookings', data),
    onSuccess: () => {
      toast.success('Walk-in booking created successfully!');
      qc.invalidateQueries(['admin-bookings']);
      qc.invalidateQueries(['admin-stats']);
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to create booking.');
    }
  });

  const onSubmit = (data) => {
    if (nights <= 0) {
      toast.error('Check-out date must be after check-in date.');
      return;
    }

    const payload = {
      room_id: data.room_id,
      guest_name: data.guest_name,
      guest_email: data.guest_email,
      guest_phone: data.guest_phone,
      check_in: data.check_in,
      check_out: data.check_out,
      total_price: calculatedTotal,
      special_requests: data.special_requests,
      status: 'confirmed', // Cashier walk-in is immediately confirmed
    };

    if (data.record_payment) {
      payload.payment_method = data.payment_method;
      payload.payment_amount = data.payment_amount || calculatedTotal;
      payload.transaction_reference = data.transaction_reference;
    }

    createMutation.mutate(payload);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', backdropFilter:'blur(4px)' }}>
      <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }} className="card" style={{ maxWidth:'600px', width:'100%', padding:'2rem', position:'relative', maxHeight:'90vh', overflowY:'auto' }}>
        <button onClick={onClose} style={{ position:'absolute', top:'1rem', right:'1rem', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer' }}><X size={20}/></button>
        <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.5rem', marginBottom:'0.2rem', color:'var(--gold)' }}>New Walk-In Booking</h2>
        <p style={{ color:'var(--text-muted)', fontSize:'0.82rem', marginBottom:'1.5rem' }}>Directly check in a guest and optionally record their payment.</p>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.2rem' }}>
          
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Select Room</label>
              <select {...register('room_id', { required: 'Room is required' })} className="form-select">
                <option value="">-- Choose Room --</option>
                {rooms.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.type}) - Tsh{r.price_per_night}/night
                  </option>
                ))}
              </select>
              {errors.room_id && <span className="form-error">{errors.room_id.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Guest Full Name</label>
              <input {...register('guest_name', { required: 'Name is required' })} className="form-input" placeholder="Guest Name" />
              {errors.guest_name && <span className="form-error">{errors.guest_name.message}</span>}
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Guest Email</label>
              <input {...register('guest_email', { required: 'Email is required' })} type="email" className="form-input" placeholder="email@example.com" />
              {errors.guest_email && <span className="form-error">{errors.guest_email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Guest Phone</label>
              <input {...register('guest_phone', { required: 'Phone is required' })} className="form-input" placeholder="Phone Number" />
              {errors.guest_phone && <span className="form-error">{errors.guest_phone.message}</span>}
            </div>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
            <div className="form-group">
              <label className="form-label">Check-In Date</label>
              <input {...register('check_in', { required: 'Check-in date is required' })} type="date" className="form-input" />
              {errors.check_in && <span className="form-error">{errors.check_in.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Check-Out Date</label>
              <input {...register('check_out', { required: 'Check-out date is required' })} type="date" className="form-input" />
              {errors.check_out && <span className="form-error">{errors.check_out.message}</span>}
            </div>
          </div>

          {nights > 0 && (
            <div style={{ padding:'0.9rem', background:'rgba(201,168,76,0.08)', border:'1px solid rgba(201,168,76,0.25)', borderRadius:'var(--radius)' }}>
              <span style={{ fontSize:'0.88rem', fontWeight:600, color:'var(--gold)' }}>
                Calculation: {nights} night{nights > 1 ? 's' : ''} × Tsh{selectedRoom?.price_per_night} = Tsh{calculatedTotal}
              </span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Special Requests (Optional)</label>
            <textarea {...register('special_requests')} className="form-textarea" rows={2} placeholder="Preferences, extra bed, key deposit notes, etc." />
          </div>

          {/* Payment Checkbox */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginTop:'0.5rem' }}>
            <input type="checkbox" {...register('record_payment')} id="record_payment_check" style={{ width:'16px', height:'16px', cursor:'pointer' }} />
            <label htmlFor="record_payment_check" style={{ fontSize:'0.88rem', fontWeight:600, cursor:'pointer', color:'var(--gold)' }}>
              Record Immediate Payment
            </label>
          </div>

          {recordPayment && (
            <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', flexDirection:'column', gap:'1rem', padding:'1rem', background:'var(--surface-2)', border:'1px solid var(--border)', borderRadius:'var(--radius)' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select {...register('payment_method')} className="form-select">
                    <option value="cash">💵 Cash</option>
                    <option value="card">💳 Card</option>
                    <option value="mobile_money">📱 Mobile Money</option>
                    <option value="bank_transfer">🏦 Bank Transfer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Amount (Tsh)</label>
                  <input {...register('payment_amount')} type="number" className="form-input" placeholder={calculatedTotal || "Amount Paid"} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Transaction Reference (Optional)</label>
                <input {...register('transaction_reference')} className="form-input" placeholder="e.g. M-Pesa Code, Card Slip ID" />
              </div>
            </motion.div>
          )}

          <button type="submit" className="btn btn-primary" style={{ marginTop:'0.5rem' }} disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creating Booking...' : 'Create Confirmed Booking'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function RecordPaymentModal({ booking, onClose }) {
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      booking_id: booking.id,
      amount: booking.total_price,
      payment_method: 'cash',
      transaction_reference: '',
    }
  });

  const paymentMutation = useMutation({
    mutationFn: (data) => api.post('/payments', data),
    onSuccess: (res) => {
      toast.success('Payment recorded successfully! Generating receipt...');
      qc.invalidateQueries(['admin-bookings']);
      qc.invalidateQueries(['admin-stats']);
      
      const payment = res.data.data;
      if (payment && payment.id) {
        api.get(`/payments/${payment.id}/receipt`, { responseType: 'blob' })
          .then(blobRes => {
            const url = window.URL.createObjectURL(new Blob([blobRes.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `receipt-${payment.transaction_reference || payment.id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
          })
          .catch(() => toast.error('Failed to auto-download receipt. You can download it manually.'));
      }
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to record payment.');
    }
  });

  const onSubmit = (data) => {
    paymentMutation.mutate(data);
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', backdropFilter:'blur(4px)' }}>
      <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }} className="card" style={{ maxWidth:'450px', width:'100%', padding:'2.2rem', position:'relative' }}>
        <button onClick={onClose} style={{ position:'absolute', top:'1rem', right:'1rem', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer' }}><X size={20}/></button>
        <h2 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.4rem', marginBottom:'0.2rem', color:'var(--gold)' }}>Record Payment</h2>
        <p style={{ color:'var(--text-muted)', fontSize:'0.82rem', marginBottom:'1.5rem' }}>Receive payment for booking #{booking.id} ({booking.guest_name}).</p>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
          <input type="hidden" {...register('booking_id')} />
          
          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select {...register('payment_method')} className="form-select">
              <option value="cash">💵 Cash</option>
              <option value="card">💳 Card</option>
              <option value="mobile_money">📱 Mobile Money</option>
              <option value="bank_transfer">🏦 Bank Transfer</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Amount Paid (Tsh)</label>
            <input {...register('amount', { required: 'Amount is required' })} type="number" className="form-input" />
            {errors.amount && <span className="form-error">{errors.amount.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Transaction Reference (Optional)</label>
            <input {...register('transaction_reference')} className="form-input" placeholder="e.g. Card Terminal ID, Phone Tx Ref" />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop:'0.5rem' }} disabled={paymentMutation.isPending}>
            {paymentMutation.isPending ? 'Recording Payment...' : 'Record Completed Payment'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminBookings() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('all');
  const [showWalkIn, setShowWalkIn] = useState(false);
  const [payBooking, setPayBooking] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => api.get('/bookings').then(r => r.data),
  });

  const { data: roomsData } = useQuery({
    queryKey: ['admin-rooms-list'],
    queryFn: () => api.get('/rooms').then(r => r.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => api.put(`/bookings/${id}/status`, { status }),
    onSuccess: () => { toast.success('Booking status updated.'); qc.invalidateQueries(['admin-bookings']); qc.invalidateQueries(['admin-stats']); },
    onError: () => toast.error('Update failed.'),
  });

  const bookings = (data?.data || []).filter(b => filter === 'all' || b.status === filter);
  const rooms = roomsData?.data || [];

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>Bookings</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.2rem' }}>Manage all room bookings and walk-in requests</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center', flexWrap:'wrap' }}>
          <button onClick={() => setShowWalkIn(true)} className="btn btn-primary btn-sm" style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
            <Plus size={15}/> New Walk-In
          </button>
          <div style={{ display:'flex', gap:'0.3rem', background:'var(--surface-2)', padding:'0.25rem', borderRadius:'6px', border:'1px solid var(--border)' }}>
            {STATUS_OPTIONS.map(s => (
              <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter===s ? 'btn-primary' : 'btn-ghost'}`} style={{ textTransform:'capitalize', fontSize:'0.75rem', padding:'0.35rem 0.65rem' }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? <div className="spinner"/> : (
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="card">
          <div className="table-wrapper" style={{ border:'none', borderRadius:0 }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Guest</th>
                  <th>Room</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Payment Status</th>
                  <th>Total Price</th>
                  <th>Status</th>
                  <th style={{ textAlign:'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign:'center', color:'var(--text-muted)', padding:'3rem' }}>No bookings found.</td></tr>
                ) : bookings.map(b => {
                  const paidSum = (b.payments || []).reduce((acc, p) => acc + parseFloat(p.amount), 0);
                  const isPaid = paidSum >= parseFloat(b.total_price);
                  const hasPartial = paidSum > 0 && paidSum < parseFloat(b.total_price);

                  return (
                    <tr key={b.id}>
                      <td style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>#{b.id}</td>
                      <td>
                        <div style={{ fontWeight:600, color:'var(--text)' }}>{b.guest_name}</div>
                        <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{b.guest_email}</div>
                        <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>{b.guest_phone}</div>
                        {b.special_requests && (
                          <div style={{ marginTop: '0.6rem', fontSize: '0.8rem', background: 'var(--surface-2)', padding: '0.5rem 0.6rem', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)', maxWidth: '240px' }}>
                            <span style={{ fontWeight: 600, color: 'var(--gold)' }}>Special Requests:</span>
                            <p style={{ color: 'var(--text-muted)', margin: '0.2rem 0 0 0', lineHeight: 1.4 }}>{b.special_requests}</p>
                          </div>
                        )}
                      </td>
                      <td style={{ fontWeight:500 }}>{b.room?.name || `Room #${b.room_id}`}</td>
                      <td>{b.check_in}</td>
                      <td>{b.check_out}</td>
                      <td>
                        {isPaid ? (
                          <span className="badge badge-success" style={{ display:'inline-flex', alignItems:'center', gap:'0.25rem' }}>
                            🟢 Paid
                          </span>
                        ) : hasPartial ? (
                          <span className="badge badge-warning" title={`Paid: Tsh ${paidSum}`} style={{ display:'inline-flex', alignItems:'center', gap:'0.25rem' }}>
                            🟡 Part Paid (Tsh {paidSum})
                          </span>
                        ) : (
                          <span className="badge badge-danger" style={{ display:'inline-flex', alignItems:'center', gap:'0.25rem' }}>
                            🔴 Unpaid
                          </span>
                        )}
                        {b.payments && b.payments.map((p, idx) => (
                          <div key={idx} style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:'0.35rem', whiteSpace:'nowrap', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                            • Tsh {p.amount} ({p.payment_method})
                            <button 
                              onClick={() => {
                                api.get(`/payments/${p.id}/receipt`, { responseType: 'blob' })
                                  .then(res => {
                                    const url = window.URL.createObjectURL(new Blob([res.data]));
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.setAttribute('download', `receipt-${p.transaction_reference || p.id}.pdf`);
                                    document.body.appendChild(link);
                                    link.click();
                                    link.remove();
                                    toast.success('Receipt downloaded successfully!');
                                  })
                                  .catch(() => toast.error('Failed to download receipt.'));
                              }}
                              style={{ background:'none', border:'none', color:'var(--gold)', cursor:'pointer', padding:'0.1rem 0.3rem', display:'inline-flex', alignItems:'center', gap:'0.2rem', textDecoration:'underline', fontSize:'0.7rem' }}
                              title="Download Receipt"
                            >
                              Receipt
                            </button>
                          </div>
                        ))}
                      </td>
                      <td style={{ color:'var(--gold)', fontWeight:700 }}>Tsh{b.total_price}</td>
                      <td>
                        <span className={`badge ${statusClass(b.status)}`}>
                          {statusIcon(b.status)} {b.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:'0.4rem', justifyContent:'flex-end', flexWrap:'wrap' }}>
                          {!isPaid && b.status !== 'cancelled' && (
                            <button
                              className="btn btn-sm"
                              style={{ background:'rgba(201,168,76,0.12)', color:'var(--gold)', border:'1px solid rgba(201,168,76,0.25)' }}
                              onClick={() => setPayBooking(b)}
                            >
                              <Coins size={13}/> Pay
                            </button>
                          )}
                          {b.status !== 'confirmed' && (
                            <button
                              className="btn btn-sm"
                              style={{ background:'rgba(82,192,120,0.15)', color:'var(--success)', border:'1px solid rgba(82,192,120,0.3)' }}
                              onClick={() => updateStatus.mutate({ id:b.id, status:'confirmed' })}
                              disabled={updateStatus.isPending}
                            >
                              <CheckCircle size={13}/> Confirm
                            </button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button
                              className="btn btn-sm"
                              style={{ background:'rgba(224,82,82,0.12)', color:'var(--danger)', border:'1px solid rgba(224,82,82,0.25)' }}
                              onClick={() => updateStatus.mutate({ id:b.id, status:'cancelled' })}
                              disabled={updateStatus.isPending}
                            >
                              <XCircle size={13}/> Cancel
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

      <AnimatePresence>
        {showWalkIn && (
          <WalkInBookingModal rooms={rooms} onClose={() => setShowWalkIn(false)} />
        )}
        {payBooking && (
          <RecordPaymentModal booking={payBooking} onClose={() => setPayBooking(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
