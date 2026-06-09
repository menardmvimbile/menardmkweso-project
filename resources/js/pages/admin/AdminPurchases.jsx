import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Loader, ShoppingCart, TrendingDown, Download, FileSpreadsheet } from 'lucide-react';
import api from '../../api/axios';

const CATS = ['supplies','maintenance','utilities','equipment','other'];
const PMETHODS = ['cash','bank_transfer','cheque','mobile_money'];
const catColor = { supplies:'#2668c0', maintenance:'#b8882a', utilities:'#2e9450', equipment:'#8b2ec4', other:'#666' };
const empty = { description:'', category:'supplies', supplier:'', amount:'', purchase_date: new Date().toISOString().slice(0,10), payment_method:'cash', reference_number:'', notes:'' };
const fmt = n => Number(n).toLocaleString('en-TZ', { minimumFractionDigits:2 });

export default function AdminPurchases() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [edit, setEdit]   = useState(null);
  const [form, setForm]   = useState(empty);
  const [delId, setDelId] = useState(null);
  const [fil, setFil]     = useState({ category:'', from:'', to:'' });
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingExcel, setIsDownloadingExcel] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(fil).filter(([,v])=>v))).toString();
      const response = await api.get(`/purchases/download?${q}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'lodge-purchases-report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Purchases PDF downloaded successfully!');
    } catch (err) {
      toast.error('Failed to download purchases PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadExcel = async () => {
    setIsDownloadingExcel(true);
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(fil).filter(([,v])=>v))).toString();
      const response = await api.get(`/purchases/download/excel?${q}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'lodge-purchases-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Purchases Excel downloaded successfully!');
    } catch (err) {
      toast.error('Failed to download purchases Excel.');
    } finally {
      setIsDownloadingExcel(false);
    }
  };

  const params = new URLSearchParams(Object.fromEntries(Object.entries(fil).filter(([,v])=>v)));
  const { data, isLoading } = useQuery({ queryKey:['purchases', fil], queryFn: () => api.get(`/purchases?${params}`).then(r=>r.data) });
  const list  = data?.data?.data || [];
  const total = data?.total || 0;

  const save = useMutation({
    mutationFn: fd => edit ? api.put(`/purchases/${edit.id}`, fd) : api.post('/purchases', fd),
    onSuccess: () => { toast.success(edit ? 'Updated!' : 'Recorded!'); qc.invalidateQueries({queryKey:['purchases']}); close(); },
    onError: e => toast.error(e.response?.data?.message || 'Error'),
  });
  const del = useMutation({
    mutationFn: id => api.delete(`/purchases/${id}`),
    onSuccess: () => { toast.success('Deleted.'); qc.invalidateQueries({queryKey:['purchases']}); setDelId(null); },
    onError: () => toast.error('Delete failed'),
  });

  const open = (p=null) => { setEdit(p); setForm(p ? { description:p.description, category:p.category, supplier:p.supplier||'', amount:p.amount, purchase_date:p.purchase_date?.slice(0,10), payment_method:p.payment_method, reference_number:p.reference_number||'', notes:p.notes||'' } : empty); setModal(true); };
  const close = () => { setModal(false); setEdit(null); setForm(empty); };
  const set = k => e => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.5rem',flexWrap:'wrap',gap:'1rem'}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display,serif',fontSize:'1.8rem'}}>Purchases</h1>
          <p style={{color:'var(--text-muted)',marginTop:'0.25rem'}}>Record and track all hotel purchases</p>
        </div>
        <div style={{display:'flex', gap:'0.75rem'}}>
          <button className="btn btn-ghost" onClick={handleDownload} disabled={isDownloading || isLoading} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)'}}>
            {isDownloading ? <Loader size={16} style={{animation:'spin 0.8s linear infinite'}}/> : <><Download size={16}/> Download PDF</>}
          </button>
          <button className="btn btn-ghost" onClick={handleDownloadExcel} disabled={isDownloadingExcel || isLoading} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)'}}>
            {isDownloadingExcel ? <Loader size={16} style={{animation:'spin 0.8s linear infinite'}}/> : <><FileSpreadsheet size={16}/> Download Excel</>}
          </button>
          <button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/> New Purchase</button>
        </div>
      </div>

      {/* Summary */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:'1rem',marginBottom:'1.5rem'}}>
        {[[`Tsh ${fmt(total)}`, 'Total Expenditure', <TrendingDown size={22}/>, 'var(--danger)'],
          [list.length, 'Records', <ShoppingCart size={22}/>, 'var(--gold)']].map(([v,l,i,c]) => (
          <div key={l} className="stat-card" style={{display:'flex',alignItems:'center',gap:'1rem'}}>
            <span style={{color:c,background:`${c}18`,padding:'0.7rem',borderRadius:'var(--radius-sm)',display:'flex'}}>{i}</span>
            <div><div style={{fontSize:'1.4rem',fontWeight:700}}>{v}</div><div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{l}</div></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{display:'flex',gap:'0.75rem',marginBottom:'1.25rem',flexWrap:'wrap'}}>
        <select className="form-input" style={{width:'auto'}} value={fil.category} onChange={e=>setFil(f=>({...f,category:e.target.value}))}>
          <option value="">All Categories</option>
          {CATS.map(c=><option key={c} value={c}>{c[0].toUpperCase()+c.slice(1)}</option>)}
        </select>
        <input className="form-input" type="date" style={{width:'auto'}} value={fil.from} onChange={e=>setFil(f=>({...f,from:e.target.value}))}/>
        <input className="form-input" type="date" style={{width:'auto'}} value={fil.to}   onChange={e=>setFil(f=>({...f,to:e.target.value}))}/>
        {Object.values(fil).some(Boolean) && <button className="btn btn-ghost btn-sm" onClick={()=>setFil({category:'',from:'',to:''})}><X size={14}/> Clear</button>}
      </div>

      {/* Table */}
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="table-wrapper">
        {isLoading ? <div style={{padding:'3rem',textAlign:'center'}}><Loader size={28} style={{animation:'spin 0.8s linear infinite'}} color="var(--gold)"/></div>
        : list.length===0 ? <div style={{padding:'3rem',textAlign:'center',color:'var(--text-muted)'}}><ShoppingCart size={40} style={{margin:'0 auto 1rem',opacity:0.3}}/><p>No purchases yet.</p></div>
        : <table>
            <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Supplier</th><th>Payment</th><th>Amount (Tsh)</th><th>By</th><th></th></tr></thead>
            <tbody>
              {list.map(p=>(
                <tr key={p.id}>
                  <td style={{whiteSpace:'nowrap'}}>{new Date(p.purchase_date).toLocaleDateString('en-GB')}</td>
                  <td><div style={{fontWeight:600,color:'var(--text)'}}>{p.description}</div>{p.notes&&<div style={{fontSize:'0.76rem',color:'var(--text-muted)'}}>{p.notes}</div>}</td>
                  <td><span style={{background:`${catColor[p.category]}18`,color:catColor[p.category],border:`1px solid ${catColor[p.category]}44`,padding:'0.18rem 0.55rem',borderRadius:100,fontSize:'0.74rem',fontWeight:600,textTransform:'capitalize'}}>{p.category}</span></td>
                  <td style={{color:'var(--text-muted)'}}>{p.supplier||'—'}</td>
                  <td style={{color:'var(--text-muted)',textTransform:'capitalize'}}>{p.payment_method.replace('_',' ')}</td>
                  <td style={{fontWeight:700,color:'var(--danger)',fontFamily:'monospace'}}>{fmt(p.amount)}</td>
                  <td style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{p.recorder?.name}</td>
                  <td><div style={{display:'flex',gap:'0.4rem'}}>
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>open(p)}><Pencil size={14}/></button>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={()=>setDelId(p.id)}><Trash2 size={14}/></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>}
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={e=>e.target===e.currentTarget&&close()}
            style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.55)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
            <motion.div initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95}}
              style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',width:'100%',maxWidth:580,maxHeight:'90vh',overflowY:'auto'}}>
              <div style={{padding:'1.5rem',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <h2 style={{fontFamily:'Playfair Display,serif',fontSize:'1.3rem'}}>{edit?'Edit Purchase':'Record Purchase'}</h2>
                <button className="btn btn-ghost btn-icon" onClick={close}><X size={18}/></button>
              </div>
              <form onSubmit={e=>{e.preventDefault();save.mutate(form);}} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <input className="form-input" required value={form.description} onChange={set('description')} placeholder="e.g. Office supplies"/>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Category *</label>
                    <select className="form-input" value={form.category} onChange={set('category')}>
                      {CATS.map(c=><option key={c} value={c}>{c[0].toUpperCase()+c.slice(1)}</option>)}
                    </select></div>
                  <div className="form-group"><label className="form-label">Amount (Tsh) *</label>
                    <input className="form-input" type="number" min="0" step="0.01" required value={form.amount} onChange={set('amount')} placeholder="0.00"/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Purchase Date *</label>
                    <input className="form-input" type="date" required value={form.purchase_date} onChange={set('purchase_date')}/></div>
                  <div className="form-group"><label className="form-label">Payment Method *</label>
                    <select className="form-input" value={form.payment_method} onChange={set('payment_method')}>
                      {PMETHODS.map(m=><option key={m} value={m}>{m.replace(/_/g,' ').replace(/\b\w/g,l=>l.toUpperCase())}</option>)}
                    </select></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Supplier</label>
                    <input className="form-input" value={form.supplier} onChange={set('supplier')} placeholder="Supplier name"/></div>
                  <div className="form-group"><label className="form-label">Reference No.</label>
                    <input className="form-input" value={form.reference_number} onChange={set('reference_number')} placeholder="Receipt/Invoice no."/></div>
                </div>
                <div className="form-group"><label className="form-label">Notes</label>
                  <textarea className="form-input" rows="2" value={form.notes} onChange={set('notes')} placeholder="Additional notes..."/></div>
                <div style={{display:'flex',justifyContent:'flex-end',gap:'0.75rem'}}>
                  <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={save.isPending}>
                    {save.isPending?<><Loader size={14} style={{animation:'spin 0.8s linear infinite'}}/> Saving...</>: edit?'Update':'Record Purchase'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {delId && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.55)',zIndex:201,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
            <motion.div initial={{scale:0.9}} animate={{scale:1}} exit={{scale:0.9}}
              style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',padding:'2rem',maxWidth:360,width:'100%',textAlign:'center'}}>
              <Trash2 size={36} color="var(--danger)" style={{margin:'0 auto 1rem'}}/>
              <h3 style={{fontFamily:'Playfair Display,serif'}}>Delete this purchase?</h3>
              <p style={{color:'var(--text-muted)',margin:'0.75rem 0 1.5rem'}}>This cannot be undone.</p>
              <div style={{display:'flex',gap:'0.75rem',justifyContent:'center'}}>
                <button className="btn btn-ghost" onClick={()=>setDelId(null)}>Cancel</button>
                <button className="btn btn-danger" onClick={()=>del.mutate(delId)} disabled={del.isPending}>
                  {del.isPending?<Loader size={14} style={{animation:'spin 0.8s linear infinite'}}/>:'Delete'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
