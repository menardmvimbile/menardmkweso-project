import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, Loader, Users, CheckCircle, DollarSign, Download, FileSpreadsheet, Upload } from 'lucide-react';
import api from '../../api/axios';

const statusStyle = {
  draft:    { bg:'rgba(150,150,150,0.12)', color:'#666',    border:'rgba(150,150,150,0.3)', label:'Draft'    },
  approved: { bg:'rgba(82,148,224,0.12)',  color:'#2668c0', border:'rgba(82,148,224,0.3)', label:'Approved'  },
  paid:     { bg:'rgba(82,192,120,0.12)',  color:'#2e9450', border:'rgba(82,192,120,0.3)', label:'Paid'      },
};
const empty = { employee_name:'', employee_role:'', pay_period:'', basic_salary:'', allowances:'', health_insurance_percentage:'', paye_percentage:'', social_security_percentage:'', other_deductions:'', notes:'' };
const fmt = n => Number(n).toLocaleString('en-TZ', { minimumFractionDigits:2 });

const currentPeriod = () => {
  const d = new Date(); return d.toLocaleString('en-US', { month:'long' }) + ' ' + d.getFullYear();
};

export default function AdminPayroll() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [edit, setEdit]   = useState(null);
  const [form, setForm]   = useState({ ...empty, pay_period: currentPeriod() });
  const [delId, setDelId] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const [uploadModal, setUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get('/payroll/template', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'payroll-upload-template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Template CSV downloaded successfully!');
    } catch (e) {
      toast.error('Failed to download template.');
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a CSV file first.');
      return;
    }
    setIsImporting(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await api.post('/payroll/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(response.data.message || 'Bulk payroll uploaded successfully!');
      qc.invalidateQueries({ queryKey: ['payroll'] });
      setUploadModal(false);
      setSelectedFile(null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload bulk payroll.';
      const errors = err.response?.data?.errors;
      if (errors && Array.isArray(errors)) {
        toast.error(`${msg}\n${errors.join('\n')}`, { duration: 6000 });
      } else {
        toast.error(msg);
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await api.get(`/payroll/download${filterPeriod ? `?pay_period=${filterPeriod}` : ''}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const filename = `payroll${filterPeriod ? '-' + filterPeriod.toLowerCase().replace(/ /g, '-') : ''}.pdf`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Payroll PDF downloaded successfully!');
    } catch (err) {
      toast.error('Failed to download payroll.');
    } finally {
      setIsDownloading(false);
    }
  };

  const [isDownloadingExcel, setIsDownloadingExcel] = useState(false);
  const handleDownloadExcel = async () => {
    setIsDownloadingExcel(true);
    try {
      const response = await api.get(`/payroll/download/excel${filterPeriod ? `?pay_period=${filterPeriod}` : ''}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const filename = `payroll${filterPeriod ? '-' + filterPeriod.toLowerCase().replace(/ /g, '-') : ''}.csv`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Payroll Excel downloaded successfully!');
    } catch (err) {
      toast.error('Failed to download Excel payroll.');
    } finally {
      setIsDownloadingExcel(false);
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: ['payroll', filterPeriod],
    queryFn: () => api.get(`/payroll${filterPeriod ? `?pay_period=${filterPeriod}` : ''}`).then(r => r.data),
  });
  const list = data?.data || [];

  const net = f => {
    const basic = parseFloat(f.basic_salary||0);
    const allowances = parseFloat(f.allowances||0);
    const healthInsPct = parseFloat(f.health_insurance_percentage||0);
    const payePct = parseFloat(f.paye_percentage||0);
    const ssPct = parseFloat(f.social_security_percentage||0);
    const otherDeductions = parseFloat(f.other_deductions||0);
    
    const healthInsAmount = basic * (healthInsPct / 100);
    const payeAmount = basic * (payePct / 100);
    const ssAmount = basic * (ssPct / 100);
    
    return basic + allowances - (healthInsAmount + payeAmount + ssAmount + otherDeductions);
  };
  const totalNet = list.reduce((s,p) => s + parseFloat(p.net_salary||0), 0);
  const paidCount = list.filter(p => p.status === 'paid').length;

  const save = useMutation({
    mutationFn: fd => edit ? api.put(`/payroll/${edit.id}`, fd) : api.post('/payroll', fd),
    onSuccess: () => { toast.success(edit ? 'Updated!' : 'Entry created!'); qc.invalidateQueries({queryKey:['payroll']}); close(); },
    onError: e => toast.error(e.response?.data?.message || 'Error'),
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => api.put(`/payroll/${id}`, { status }),
    onSuccess: () => { toast.success('Status updated!'); qc.invalidateQueries({queryKey:['payroll']}); },
    onError: () => toast.error('Failed'),
  });
  const del = useMutation({
    mutationFn: id => api.delete(`/payroll/${id}`),
    onSuccess: () => { toast.success('Deleted.'); qc.invalidateQueries({queryKey:['payroll']}); setDelId(null); },
    onError: e => toast.error(e.response?.data?.message || 'Delete failed'),
  });

  const open = (p=null) => {
    setEdit(p);
    setForm(p ? { employee_name:p.employee_name, employee_role:p.employee_role, pay_period:p.pay_period,
      basic_salary:p.basic_salary, allowances:p.allowances,
      health_insurance_percentage:p.health_insurance_percentage, paye_percentage:p.paye_percentage, social_security_percentage:p.social_security_percentage, other_deductions:p.other_deductions,
      notes:p.notes||'' }
      : { ...empty, pay_period: currentPeriod() });
    setModal(true);
  };
  const close = () => { setModal(false); setEdit(null); };
  const set = k => e => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1.5rem',flexWrap:'wrap',gap:'1rem'}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display,serif',fontSize:'1.8rem'}}>Payroll</h1>
          <p style={{color:'var(--text-muted)',marginTop:'0.25rem'}}>Prepare and manage employee salary payments</p>
        </div>
        <div style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
          <button className="btn btn-ghost" onClick={handleDownloadTemplate} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)',color:'var(--gold)'}} title="Download sample CSV format for bulk importing payroll">
            <Download size={16}/> Sample Excel Format
          </button>
          <button className="btn btn-ghost" onClick={handleDownload} disabled={isDownloading || isLoading} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)'}}>
            {isDownloading ? <Loader size={16} style={{animation:'spin 0.8s linear infinite'}}/> : <><Download size={16}/> Download PDF</>}
          </button>
          <button className="btn btn-ghost" onClick={handleDownloadExcel} disabled={isDownloadingExcel || isLoading} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)'}}>
            {isDownloadingExcel ? <Loader size={16} style={{animation:'spin 0.8s linear infinite'}}/> : <><FileSpreadsheet size={16}/> Download Excel</>}
          </button>
          <button className="btn btn-ghost" onClick={() => setUploadModal(true)} style={{display:'flex',alignItems:'center',gap:'0.4rem',border:'1px solid var(--border)'}}>
            <Upload size={16}/> Bulk Upload
          </button>
          <button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/> New Entry</button>
        </div>
      </div>

      {/* Summary */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'1rem',marginBottom:'1.5rem'}}>
        {[[`Tsh ${fmt(totalNet)}`, 'Total Net Payroll', <DollarSign size={22}/>, 'var(--gold)'],
          [list.length, 'Entries', <Users size={22}/>, 'var(--info)'],
          [paidCount, 'Paid', <CheckCircle size={22}/>, 'var(--success)']].map(([v,l,i,c]) => (
          <div key={l} className="stat-card" style={{display:'flex',alignItems:'center',gap:'1rem'}}>
            <span style={{color:c,background:`${c}18`,padding:'0.7rem',borderRadius:'var(--radius-sm)',display:'flex'}}>{i}</span>
            <div><div style={{fontSize:'1.3rem',fontWeight:700}}>{v}</div><div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{l}</div></div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{display:'flex',gap:'0.75rem',marginBottom:'1.25rem',alignItems:'center'}}>
        <input className="form-input" style={{width:'200px'}} value={filterPeriod} onChange={e=>setFilterPeriod(e.target.value)} placeholder="Filter by period e.g. May 2026"/>
        {filterPeriod && <button className="btn btn-ghost btn-sm" onClick={()=>setFilterPeriod('')}><X size={14}/> Clear</button>}
      </div>

      {/* Table */}
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="table-wrapper">
        {isLoading ? <div style={{padding:'3rem',textAlign:'center'}}><Loader size={28} style={{animation:'spin 0.8s linear infinite'}} color="var(--gold)"/></div>
        : list.length===0 ? <div style={{padding:'3rem',textAlign:'center',color:'var(--text-muted)'}}><Users size={40} style={{margin:'0 auto 1rem',opacity:0.3}}/><p>No payroll entries yet.</p></div>
        : <table>
            <thead><tr><th>Employee</th><th>Role</th><th>Period</th><th>Basic (Tsh)</th><th>Allowances</th><th>Deductions</th><th>Net (Tsh)</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(p => {
                const s = statusStyle[p.status] || statusStyle.draft;
                return (
                  <tr key={p.id}>
                    <td><div style={{fontWeight:600,color:'var(--text)'}}>{p.employee_name}</div><div style={{fontSize:'0.76rem',color:'var(--text-muted)'}}>{p.preparer ? `By ${p.preparer.name}` : ''}</div></td>
                    <td style={{textTransform:'capitalize',color:'var(--text-muted)'}}>{p.employee_role}</td>
                    <td style={{whiteSpace:'nowrap'}}>{p.pay_period}</td>
                    <td style={{fontFamily:'monospace'}}>{fmt(p.basic_salary)}</td>
                    <td style={{fontFamily:'monospace',color:'var(--success)'}}>{fmt(p.allowances)}</td>
                    <td style={{fontFamily:'monospace',color:'var(--danger)',verticalAlign:'top'}}>
                      <div>{fmt(p.deductions)}</div>
                      {(parseFloat(p.health_insurance)>0 || parseFloat(p.paye)>0 || parseFloat(p.social_security)>0 || parseFloat(p.other_deductions)>0) && (
                        <div style={{fontSize:'0.7rem',color:'var(--text-muted)',marginTop:'0.2rem',lineHeight:1.2,fontWeight:500}}>
                          {parseFloat(p.health_insurance)>0 && <div>Ins ({Number(p.health_insurance_percentage).toFixed(1)}%): {fmt(p.health_insurance)}</div>}
                          {parseFloat(p.paye)>0 && <div>PAYE ({Number(p.paye_percentage).toFixed(1)}%): {fmt(p.paye)}</div>}
                          {parseFloat(p.social_security)>0 && <div>SS ({Number(p.social_security_percentage).toFixed(1)}%): {fmt(p.social_security)}</div>}
                          {parseFloat(p.other_deductions)>0 && <div>Other: {fmt(p.other_deductions)}</div>}
                        </div>
                      )}
                    </td>
                    <td style={{fontWeight:700,fontFamily:'monospace',color:'var(--gold)'}}>{fmt(p.net_salary)}</td>
                    <td>
                      <span style={{background:s.bg,color:s.color,border:`1px solid ${s.border}`,padding:'0.18rem 0.55rem',borderRadius:100,fontSize:'0.74rem',fontWeight:600}}>{s.label}</span>
                    </td>
                    <td>
                      <div style={{display:'flex',gap:'0.4rem'}}>
                        {p.status==='draft' && <button className="btn btn-ghost btn-sm" style={{fontSize:'0.75rem',color:'var(--info)'}} onClick={()=>updateStatus.mutate({id:p.id,status:'approved'})}>Approve</button>}
                        {p.status==='approved' && <button className="btn btn-ghost btn-sm" style={{fontSize:'0.75rem',color:'var(--success)'}} onClick={()=>updateStatus.mutate({id:p.id,status:'paid'})}>Mark Paid</button>}
                        {p.status !== 'paid' && <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>open(p)}><Pencil size={14}/></button>}
                        {p.status !== 'paid' && <button className="btn btn-danger btn-sm btn-icon" onClick={()=>setDelId(p.id)}><Trash2 size={14}/></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>}
      </motion.div>

      {/* Net preview */}
      {modal && (
        <div style={{background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.3)',borderRadius:'var(--radius-sm)',padding:'0.6rem 1rem',fontSize:'0.9rem',color:'var(--gold)',fontWeight:600,marginTop:'0.5rem',display:'none'}}>
          Net: Tsh {fmt(net(form))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={e=>e.target===e.currentTarget&&close()}
            style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.55)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
            <motion.div initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95}}
              style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',width:'100%',maxWidth:560,maxHeight:'90vh',overflowY:'auto'}}>
              <div style={{padding:'1.5rem',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <h2 style={{fontFamily:'Playfair Display,serif',fontSize:'1.3rem'}}>{edit?'Edit Entry':'New Payroll Entry'}</h2>
                <button className="btn btn-ghost btn-icon" onClick={close}><X size={18}/></button>
              </div>
              <form onSubmit={e=>{e.preventDefault();save.mutate(form);}} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Employee Name *</label>
                    <input className="form-input" required value={form.employee_name} onChange={set('employee_name')} placeholder="Full name"/></div>
                  <div className="form-group"><label className="form-label">Role *</label>
                    <input className="form-input" required value={form.employee_role} onChange={set('employee_role')} placeholder="e.g. Receptionist"/></div>
                </div>
                <div className="form-group"><label className="form-label">Pay Period *</label>
                  <input className="form-input" required value={form.pay_period} onChange={set('pay_period')} placeholder="e.g. May 2026"/></div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Basic Salary *</label>
                    <input className="form-input" type="number" min="0" step="0.01" required value={form.basic_salary} onChange={set('basic_salary')} placeholder="0.00"/></div>
                  <div className="form-group"><label className="form-label">Allowances</label>
                    <input className="form-input" type="number" min="0" step="0.01" value={form.allowances} onChange={set('allowances')} placeholder="0.00"/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Health Ins. (NHIF %)</label>
                    <input className="form-input" type="number" min="0" max="100" step="0.1" value={form.health_insurance_percentage} onChange={set('health_insurance_percentage')} placeholder="e.g. 3.0"/></div>
                  <div className="form-group"><label className="form-label">PAYE (%)</label>
                    <input className="form-input" type="number" min="0" max="100" step="0.1" value={form.paye_percentage} onChange={set('paye_percentage')} placeholder="e.g. 15.0"/></div>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
                  <div className="form-group"><label className="form-label">Social Security (%)</label>
                    <input className="form-input" type="number" min="0" max="100" step="0.1" value={form.social_security_percentage} onChange={set('social_security_percentage')} placeholder="e.g. 5.0"/></div>
                  <div className="form-group"><label className="form-label">Other Deductions (Tsh)</label>
                    <input className="form-input" type="number" min="0" step="0.01" value={form.other_deductions} onChange={set('other_deductions')} placeholder="0.00"/></div>
                </div>
                {/* Net preview */}
                <div style={{background:'rgba(201,168,76,0.1)',border:'1px solid rgba(201,168,76,0.3)',borderRadius:'var(--radius-sm)',padding:'0.75rem 1rem',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <span style={{fontSize:'0.85rem',color:'var(--text-muted)'}}>Calculated Net Salary</span>
                  <span style={{fontSize:'1.1rem',fontWeight:700,color:'var(--gold)',fontFamily:'monospace'}}>Tsh {fmt(Math.max(0, net(form)))}</span>
                </div>
                <div className="form-group"><label className="form-label">Notes</label>
                  <textarea className="form-input" rows="2" value={form.notes} onChange={set('notes')} placeholder="Additional notes..."/></div>
                <div style={{display:'flex',justifyContent:'flex-end',gap:'0.75rem'}}>
                  <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={save.isPending}>
                    {save.isPending?<><Loader size={14} style={{animation:'spin 0.8s linear infinite'}}/> Saving...</>: edit?'Update':'Create Entry'}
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
              <h3 style={{fontFamily:'Playfair Display,serif'}}>Delete payroll entry?</h3>
              <p style={{color:'var(--text-muted)',margin:'0.75rem 0 1.5rem'}}>Paid entries cannot be deleted.</p>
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
      {/* Bulk Upload Modal */}
      <AnimatePresence>
        {uploadModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={e=>e.target===e.currentTarget&&setUploadModal(false)}
            style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.55)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem'}}>
            <motion.div initial={{scale:0.95,y:20}} animate={{scale:1,y:0}} exit={{scale:0.95}}
              style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',width:'100%',maxWidth:640,maxHeight:'90vh',overflowY:'auto'}}>
              <div style={{padding:'1.5rem',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <h2 style={{fontFamily:'Playfair Display,serif',fontSize:'1.3rem'}}>Bulk Import Payroll</h2>
                <button className="btn btn-ghost btn-icon" onClick={()=>setUploadModal(false)}><X size={18}/></button>
              </div>
              <div style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1.25rem'}}>
                
                {/* Information and Download Template */}
                <div style={{background:'rgba(201,168,76,0.06)',border:'1px solid rgba(201,168,76,0.2)',borderRadius:'var(--radius-sm)',padding:'1rem',fontSize:'0.9rem'}}>
                  <h3 style={{fontWeight:600,color:'var(--gold)',marginBottom:'0.5rem',display:'flex',alignItems:'center',gap:'0.4rem'}}>
                    <FileSpreadsheet size={18}/> Instructions & Guidelines
                  </h3>
                  <p style={{color:'var(--text-muted)',lineHeight:1.4,fontSize:'0.82rem',marginBottom:'0.75rem'}}>
                    Please download the standard CSV template and fill in the columns correctly. 
                    All values entered for <strong>Health Insurance %, PAYE %, and Social Security %</strong> should be numerical values representing percentages of the basic salary. Commas in currency formats will be handled automatically.
                  </p>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleDownloadTemplate} style={{color:'var(--gold)',border:'1px solid rgba(201,168,76,0.3)',display:'inline-flex',alignItems:'center',gap:'0.4rem'}}>
                    <Download size={14}/> Download Blank CSV Template
                  </button>
                </div>

                {/* Visually stunning excel example row */}
                <div>
                  <h4 style={{fontSize:'0.85rem',fontWeight:600,color:'var(--text)',marginBottom:'0.5rem'}}>CSV Format Structure (Example Row)</h4>
                  <div style={{overflowX:'auto',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)'}}>
                    <table style={{width:'100%',borderCollapse:'collapse',fontSize:'0.75rem',textAlign:'left'}}>
                      <thead>
                        <tr style={{background:'var(--surface-muted)',borderBottom:'1px solid var(--border)'}}>
                          {['Name', 'Role', 'Period', 'Basic', 'Allow.', 'NHIF %', 'PAYE %', 'SS %', 'Other', 'Notes'].map(h => (
                            <th key={h} style={{padding:'0.4rem 0.6rem',fontWeight:600,color:'var(--text-muted)'}}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{borderBottom:'1px solid var(--border)'}}>
                          <td style={{padding:'0.4rem 0.6rem'}}>Jane Doe</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>Receptionist</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>May 2026</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>500,000</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>45,000</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>3.0</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>15.0</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>5.0</td>
                          <td style={{padding:'0.4rem 0.6rem'}}>12,000</td>
                          <td style={{padding:'0.4rem 0.6rem',color:'var(--text-muted)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:100}}>Sample notes</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Upload Form */}
                <form onSubmit={handleUploadSubmit} style={{display:'flex',flexDirection:'column',gap:'1rem',marginTop:'0.5rem'}}>
                  <div style={{border:'2px dashed var(--border)',borderRadius:'var(--radius-md)',padding:'2rem 1.5rem',textAlign:'center',background:'var(--surface-muted)',cursor:'pointer',position:'relative'}}
                    onClick={() => document.getElementById('bulk-payroll-file').click()}>
                    <Upload size={32} style={{color:'var(--text-muted)',margin:'0 auto 0.75rem',opacity:0.6}}/>
                    <p style={{fontSize:'0.9rem',fontWeight:600}}>{selectedFile ? selectedFile.name : 'Select or drag your filled CSV file'}</p>
                    <p style={{fontSize:'0.76rem',color:'var(--text-muted)',marginTop:'0.25rem'}}>Only supports CSV files (.csv) up to 5MB</p>
                    <input id="bulk-payroll-file" type="file" accept=".csv" style={{display:'none'}} onChange={e => setSelectedFile(e.target.files[0])}/>
                  </div>

                  <div style={{display:'flex',justifyContent:'flex-end',gap:'0.75rem',marginTop:'0.5rem'}}>
                    <button type="button" className="btn btn-ghost" onClick={()=>{setUploadModal(false);setSelectedFile(null);}}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={isImporting || !selectedFile}>
                      {isImporting ? <><Loader size={14} style={{animation:'spin 0.8s linear infinite'}}/> Importing...</> : 'Upload & Import'}
                    </button>
                  </div>
                </form>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
