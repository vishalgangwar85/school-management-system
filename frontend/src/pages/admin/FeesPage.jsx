import React,{useEffect,useState,useCallback} from 'react';
import {FiPlus,FiEdit2,FiFileText,FiPrinter} from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import {PageHeader,Modal,Skeleton,EmptyState,Pagination,StatusBadge,FormField} from '../../components/shared/UI';

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash (School Office)' },
  { value: 'bank_transfer', label: 'Bank Transfer / NEFT' },
  { value: 'cheque', label: 'Cheque / DD' },
  { value: 'office_upi', label: 'UPI (Manual Office Verification)' },
  { value: 'other', label: 'Card POS / Other (School Desk)' },
];

export default function FeesPage(){
  const [fees,setFees]=useState([]); const [loading,setLoading]=useState(true);
  const [status,setStatus]=useState(''); const [page,setPage]=useState(1); const [pages,setPages]=useState(1); const [total,setTotal]=useState(0);
  const [summary,setSummary]=useState(null);
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const [receipt,setReceipt]=useState(null);
  const [form,setForm]=useState({student:'',amount:'',type:'tuition',status:'pending',paymentMethod:'cash',dueDate:'',month:'',remarks:''}); const [saving,setSaving]=useState(false);
  const [students,setStudents]=useState([]);

  const fetch=useCallback(async()=>{ setLoading(true);
    try{const {data}=await api.get('/admin/fees',{params:{status,page,limit:10}});setFees(data.data);setPages(data.pages);setTotal(data.total);setSummary(data.summary||null);}
    catch{toast.error('Failed');} finally{setLoading(false);}
  },[status,page]);

  useEffect(()=>{fetch();},[fetch]);
  useEffect(()=>{api.get('/admin/students',{params:{limit:200}}).then(r=>setStudents(r.data.data)).catch(()=>{});},[] );

  const hc=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
  const openAdd=()=>{setEditing(null);setForm({student:'',amount:'',type:'tuition',status:'pending',paymentMethod:'cash',dueDate:new Date().toISOString().split('T')[0],month:'',remarks:''});setModal(true);};
  const openEdit=f=>{setEditing(f._id);setForm({student:f.student?._id||'',amount:f.amount||'',type:f.type||'tuition',status:f.status||'pending',paymentMethod:f.paymentMethod||'cash',dueDate:f.dueDate?.split('T')[0]||'',month:f.month||'',remarks:f.remarks||''});setModal(true);};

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

      <div className="card" style={{padding:'0.75rem 1rem',marginBottom:'1rem',borderColor:'rgba(56,189,248,0.2)',background:'rgba(56,189,248,0.06)'}}>
        <p style={{fontSize:'0.78rem',color:'#bae6fd'}}>
          Note: Fee collection &amp; receipt generation currently tracks offline/office-verified payments. Online payment gateway checkout is not enabled. Manage class fee structures under <strong>Academics &amp; Exams → Fee Structures</strong>.
        </p>
      </div>

      <div className="card card-glow">
        {loading?<Skeleton/>:fees.length===0?<EmptyState icon="💰" title="No fee records" action={<button className="btn btn-primary" onClick={openAdd}>Add Record</button>}/>:(
          <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Type</th><th>Amount</th><th>Month</th><th>Due Date</th><th>Receipt</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{fees.map(f=>(
              <tr key={f._id}>
                <td style={{fontWeight:500,color:'#f1f5f9'}}>{f.student?.user?.name||'—'}<div style={{fontSize:'0.72rem',color:'#64748b'}}>{f.student?.rollNumber||''}</div></td>
                <td><span className="badge badge-purple capitalize">{f.type}</span></td>
                <td><span style={{fontFamily:"'JetBrains Mono',monospace",color:'#00e5ff',fontSize:'0.875rem'}}>₹{f.amount?.toLocaleString()}</span></td>
                <td style={{fontSize:'0.8rem',color:'#94a3b8'}}>{f.month||'—'}</td>
                <td style={{fontSize:'0.8rem',color:'#94a3b8'}}>{f.dueDate?new Date(f.dueDate).toLocaleDateString('en-IN'):'—'}</td>
                <td style={{fontSize:'0.76rem',fontFamily:"'JetBrains Mono',monospace",color:'#94a3b8'}}>{f.receiptNumber||'—'}</td>
                <td><StatusBadge status={f.status}/></td>
                <td>
                  <div style={{display:'flex',gap:'0.25rem'}}>
                    <button className="btn-icon btn-icon-cyan" onClick={()=>openEdit(f)} title="Edit Fee"><FiEdit2 size={14}/></button>
                    {f.status==='paid'&&<button className="btn-icon" onClick={()=>setReceipt(f)} title="View / Print Receipt" style={{color:'#34d399',borderColor:'rgba(52,211,153,0.25)'}}><FiFileText size={14}/></button>}
                  </div>
                </td>
              </tr>))}</tbody></table></div>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage}/>

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={editing?'Edit Fee':'New Fee Record'}>
        <form onSubmit={handleSubmit}>
          <FormField label="Student" required><select name="student" value={form.student} onChange={hc} className="input"><option value="">Select</option>{students.map(s=><option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}</select></FormField>
          <div className="form-grid">
            <FormField label="Amount (₹)" required><input name="amount" type="number" value={form.amount} onChange={hc} className="input" placeholder="5000"/></FormField>
            <FormField label="Type"><select name="type" value={form.type} onChange={hc} className="input">{['tuition','transport','library','sports','exam','other'].map(t=><option key={t}>{t}</option>)}</select></FormField>
            <FormField label="Status"><select name="status" value={form.status} onChange={hc} className="input">{['pending','paid','overdue'].map(s=><option key={s}>{s}</option>)}</select></FormField>
            <FormField label="Payment Method"><select name="paymentMethod" value={form.paymentMethod} onChange={hc} className="input">{PAYMENT_METHODS.map(m=><option key={m.value} value={m.value}>{m.label}</option>)}</select></FormField>
            <FormField label="Due Date" required><input name="dueDate" type="date" value={form.dueDate} onChange={hc} className="input"/></FormField>
            <FormField label="Month (e.g. January 2026)"><input name="month" value={form.month} onChange={hc} className="input" placeholder="January 2026"/></FormField>
          </div>
          <FormField label="Remarks"><input name="remarks" value={form.remarks} onChange={hc} className="input"/></FormField>
          <div className="flex gap-3" style={{marginTop:'1rem'}}><button type="button" onClick={()=>setModal(false)} className="btn btn-ghost flex-1">Cancel</button><button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving?<div className="spinner spinner-sm"/>:'Save'}</button></div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(receipt)} onClose={()=>setReceipt(null)} title="Official Fee Receipt">
        {receipt&&(
          <div style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
            <div style={{padding:'1rem',borderRadius:'0.75rem',border:'1px solid rgba(52,211,153,0.25)',background:'rgba(16,185,129,0.06)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'0.75rem'}}>
                <strong style={{color:'#f1f5f9',fontSize:'1rem'}}>EduMatrix Pro — Fee Receipt</strong>
                <span className="badge badge-green">PAID</span>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.5rem',fontSize:'0.82rem',color:'#cbd5e1'}}>
                <div><span style={{color:'#64748b'}}>Receipt No:</span> {receipt.receiptNumber||'Recorded in Office'}</div>
                <div><span style={{color:'#64748b'}}>Student:</span> {receipt.student?.user?.name||'—'}</div>
                <div><span style={{color:'#64748b'}}>Roll No:</span> {receipt.student?.rollNumber||'—'}</div>
                <div><span style={{color:'#64748b'}}>Category:</span> {receipt.type}</div>
                <div><span style={{color:'#64748b'}}>Amount:</span> ₹{receipt.amount?.toLocaleString()}</div>
                <div><span style={{color:'#64748b'}}>Method:</span> {PAYMENT_METHODS.find(m=>m.value===receipt.paymentMethod)?.label||receipt.paymentMethod||'Office Desk'}</div>
                <div><span style={{color:'#64748b'}}>Month:</span> {receipt.month||'—'}</div>
                <div><span style={{color:'#64748b'}}>Paid Date:</span> {receipt.paidDate?new Date(receipt.paidDate).toLocaleDateString('en-IN'):'—'}</div>
              </div>
              {receipt.remarks&&<p style={{fontSize:'0.78rem',color:'#94a3b8',marginTop:'0.6rem'}}>Remarks: {receipt.remarks}</p>}
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-ghost flex-1" onClick={()=>setReceipt(null)}>Close</button>
              <button type="button" className="btn btn-primary flex-1" onClick={()=>window.print()}><FiPrinter size={14}/> Print Receipt</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
