import React,{useEffect,useState,useCallback} from 'react';
import {FiPlus,FiEdit2,FiPrinter} from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import {PageHeader,Modal,Skeleton,EmptyState,Pagination,StatusBadge,FormField} from '../../components/shared/UI';

export default function FeesPage(){
  const [fees,setFees]=useState([]); const [loading,setLoading]=useState(true);
  const [status,setStatus]=useState(''); const [page,setPage]=useState(1); const [pages,setPages]=useState(1); const [total,setTotal]=useState(0);
  const [summary,setSummary]=useState(null);
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const [receipt,setReceipt]=useState(null);
  const [form,setForm]=useState({student:'',amount:'',type:'tuition',status:'pending',dueDate:'',month:'',remarks:''}); const [saving,setSaving]=useState(false);
  const [students,setStudents]=useState([]);

  const fetch=useCallback(async()=>{ setLoading(true);
    try{const {data}=await api.get('/admin/fees',{params:{status,page,limit:10}});setFees(data.data);setPages(data.pages);setTotal(data.total);setSummary(data.summary||null);}
    catch{toast.error('Failed');} finally{setLoading(false);}
  },[status,page]);

  useEffect(()=>{fetch();},[fetch]);
  useEffect(()=>{api.get('/admin/students',{params:{limit:200}}).then(r=>setStudents(r.data.data)).catch(()=>{});},[] );

  const hc=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
  const openAdd=()=>{setEditing(null);setForm({student:'',amount:'',type:'tuition',status:'pending',dueDate:new Date().toISOString().split('T')[0],month:'',remarks:''});setModal(true);};
  const openEdit=f=>{setEditing(f._id);setForm({student:f.student?._id||'',amount:f.amount||'',type:f.type||'tuition',status:f.status||'pending',dueDate:f.dueDate?.split('T')[0]||'',month:f.month||'',remarks:f.remarks||''});setModal(true);};

  const handleSubmit=async e=>{e.preventDefault();if(!form.student||!form.amount||!form.dueDate){toast.error('Student, amount & due date required');return;}setSaving(true);
    try{if(editing){await api.put(`/admin/fees/${editing}`,form);toast.success('Updated');}else{await api.post('/admin/fees',form);toast.success('Created');}setModal(false);fetch();}
    catch(err){toast.error(err.response?.data?.message||'Failed');}finally{setSaving(false);}};

  const totalPaid = summary ? summary.totalPaid : fees.filter(f=>f.status==='paid').reduce((s,f)=>s+f.amount,0);
  const totalPend = summary ? summary.totalPending : fees.filter(f=>f.status!=='paid').reduce((s,f)=>s+f.amount,0);

  return(
    <div>
      <PageHeader title="Fee Management" subtitle={`${total} records`} badge={{text:'FINANCE',color:'amber'}}
        actions={<button className="btn btn-primary" onClick={openAdd}><FiPlus size={14}/>Add Record</button>}/>

      <div className="page-grid grid-3 mb-5">
        {[{l:'Collected',v:`₹${totalPaid.toLocaleString()}`,c:'green'},{l:'Outstanding',v:`₹${totalPend.toLocaleString()}`,c:'amber'},{l:'Total Records',v:total,c:'cyan'}].map(s=>(
          <div key={s.l} className={`stat-card stat-card-${s.c}`} style={{padding:'1rem',textAlign:'center'}}>
            <p style={{fontSize:'0.68rem',color:'#64748b',fontFamily:"'JetBrains Mono',monospace",textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:'0.3rem'}}>{s.l}</p>
            <p style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'1.25rem',fontWeight:700,color:s.c==='green'?'#34d399':s.c==='amber'?'#fbbf24':'#00e5ff'}}>{s.v}</p>
          </div>
        ))}
      </div>

      <div className="filter-row">
        {['','pending','paid','overdue'].map(s=>(
          <button key={s} onClick={()=>{setStatus(s);setPage(1);}} className={`filter-chip${status===s?' active':''}`}>{s||'All'}</button>
        ))}
      </div>

      <div className="card card-glow">
        {loading?<Skeleton/>:fees.length===0?<EmptyState icon="💰" title="No fee records" action={<button className="btn btn-primary" onClick={openAdd}>Add Record</button>}/>:(
          <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Type</th><th>Amount</th><th>Month</th><th>Due Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{fees.map(f=>(
              <tr key={f._id}>
                <td style={{fontWeight:500,color:'#f1f5f9'}}>{f.student?.user?.name||'—'}</td>
                <td><span className="badge badge-purple capitalize">{f.type}</span></td>
                <td><span style={{fontFamily:"'JetBrains Mono',monospace",color:'#00e5ff',fontSize:'0.875rem'}}>₹{f.amount?.toLocaleString()}</span></td>
                <td style={{fontSize:'0.8rem',color:'#94a3b8'}}>{f.month||'—'}</td>
                <td style={{fontSize:'0.8rem',color:'#94a3b8'}}>{f.dueDate?new Date(f.dueDate).toLocaleDateString('en-IN'):'—'}</td>
                <td><StatusBadge status={f.status}/></td>
                <td><div style={{display:'flex',gap:'0.25rem'}}><button className="btn-icon btn-icon-cyan" onClick={()=>openEdit(f)}><FiEdit2 size={14}/></button>{f.status==='paid'&&<button className="btn-icon btn-icon-purple" title="Print Receipt" onClick={()=>setReceipt(f)}><FiPrinter size={14}/></button>}</div></td>
              </tr>))}</tbody></table></div>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage}/>

      <Modal isOpen={Boolean(receipt)} onClose={()=>setReceipt(null)} title="Official Fee Receipt">
        {receipt && (
          <div>
            <p className="text-xs text-slate-400" style={{marginBottom:'0.75rem'}}>Recorded by School Office (Manual / Offline Receipt Reference)</p>
            <div style={{padding:'1rem',borderRadius:8,border:'1px solid rgba(255,255,255,0.1)',marginBottom:'1rem'}} className="text-sm">
              <div><strong>Receipt No:</strong> {receipt.receiptNumber || `RCPT-${receipt._id.slice(-6).toUpperCase()}`}</div>
              <div><strong>Student:</strong> {receipt.student?.user?.name || '—'}</div>
              <div><strong>Category:</strong> {receipt.type} · {receipt.month || '—'}</div>
              <div><strong>Amount Paid:</strong> ₹{receipt.amount?.toLocaleString()}</div>
              <div><strong>Paid Date:</strong> {receipt.paidDate ? new Date(receipt.paidDate).toLocaleDateString('en-IN') : '—'}</div>
              {receipt.remarks && <div><strong>Remarks:</strong> {receipt.remarks}</div>}
            </div>
            <button type="button" className="btn btn-primary btn-full" onClick={()=>window.print()}><FiPrinter size={14}/> Print Receipt</button>
          </div>
        )}
      </Modal>

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={editing?'Edit Fee':'New Fee Record'}>
        <form onSubmit={handleSubmit}>
          <FormField label="Student" required><select name="student" value={form.student} onChange={hc} className="input"><option value="">Select</option>{students.map(s=><option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}</select></FormField>
          <div className="form-grid">
            <FormField label="Amount (₹)" required><input name="amount" type="number" value={form.amount} onChange={hc} className="input" placeholder="5000"/></FormField>
            <FormField label="Type"><select name="type" value={form.type} onChange={hc} className="input">{['tuition','transport','library','sports','exam','other'].map(t=><option key={t}>{t}</option>)}</select></FormField>
            <FormField label="Status"><select name="status" value={form.status} onChange={hc} className="input">{['pending','paid','overdue'].map(s=><option key={s}>{s}</option>)}</select></FormField>
            <FormField label="Due Date" required><input name="dueDate" type="date" value={form.dueDate} onChange={hc} className="input"/></FormField>
          </div>
          <FormField label="Month (e.g. January 2025)"><input name="month" value={form.month} onChange={hc} className="input" placeholder="January 2025"/></FormField>
          <FormField label="Remarks"><input name="remarks" value={form.remarks} onChange={hc} className="input"/></FormField>
          <div className="flex gap-3" style={{marginTop:'1rem'}}><button type="button" onClick={()=>setModal(false)} className="btn btn-ghost flex-1">Cancel</button><button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving?<div className="spinner spinner-sm"/>:'Save'}</button></div>
        </form>
      </Modal>
    </div>
  );
}
