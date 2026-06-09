import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Download, CreditCard, Loader, Search } from 'lucide-react';
import api from '../../api/axios';

const fmt = n => Number(n).toLocaleString('en-TZ', { minimumFractionDigits:2 });

export default function AdminPayments() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => api.get('/payments').then(r => r.data.data),
  });

  const list = data || [];
  
  const filteredList = list.filter(p => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      (p.transaction_reference && p.transaction_reference.toLowerCase().includes(term)) ||
      (p.booking?.guest_name && p.booking.guest_name.toLowerCase().includes(term)) ||
      (p.id.toString().includes(term))
    );
  });

  const downloadReceipt = (p) => {
    api.get(`/payments/${p.id}/receipt`, { responseType: 'blob' })
      .then(res => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `receipt-${p.transaction_reference || p.id}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Receipt downloading...');
      })
      .catch(() => toast.error('Failed to download receipt.'));
  };

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display,serif', fontSize:'1.8rem' }}>Payments & Receipts</h1>
          <p style={{ color:'var(--text-muted)', marginTop:'0.25rem' }}>View received payments and reprint thermal receipts</p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
          <div className="form-group" style={{ margin:0, position:'relative' }}>
            <Search size={16} style={{ position:'absolute', left:'10px', top:'10px', color:'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search guest or ref..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: '32px', width: '250px' }}
            />
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} className="table-wrapper card" style={{ padding: 0 }}>
        {isLoading ? (
          <div style={{ padding:'3rem', textAlign:'center' }}>
            <Loader size={28} style={{ animation:'spin 0.8s linear infinite', color:'var(--gold)', margin:'0 auto' }} />
          </div>
        ) : filteredList.length === 0 ? (
          <div style={{ padding:'3rem', textAlign:'center', color:'var(--text-muted)' }}>
            <CreditCard size={40} style={{ margin:'0 auto 1rem', opacity:0.3 }}/>
            <p>No payments found.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Receipt No</th>
                <th>Date</th>
                <th>Guest (Booking #)</th>
                <th>Method</th>
                <th>Ref / Txn ID</th>
                <th>Amount (Tsh)</th>
                <th>Cashier</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>
                    RCT-{String(p.id).padStart(6, '0')}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                    {new Date(p.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.booking?.guest_name || 'Unknown'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Booking #{p.booking_id}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>
                    {p.payment_method.replace('_', ' ')}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {p.transaction_reference || '—'}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--success)', fontFamily: 'monospace' }}>
                    {fmt(p.amount)}
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {p.receiver?.name || 'System'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="btn btn-sm btn-outline" 
                      onClick={() => downloadReceipt(p)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderColor: 'var(--border)' }}
                    >
                      <Download size={14} /> Reprint
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </div>
  );
}
