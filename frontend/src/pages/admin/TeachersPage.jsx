import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader, SearchBar, Modal, ConfirmDialog, Skeleton, EmptyState, Pagination, FormField } from '../../components/shared/UI';

const DEPTS = ['Mathematics','Science','Physics','Chemistry','Biology','English','Hindi','Social Studies','Computer Science','PE'];

export default function TeachersPage() {
  const [teachers,setTeachers]=useState([]); const [loading,setLoading]=useState(true);
  const [search,setSearch]=useState(''); const [page,setPage]=useState(1); const [pages,setPages]=useState(1); const [total,setTotal]=useState(0);
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:'',email:'',loginId:'',password:'',employeeId:'',department:'',qualification:'',subjects:'',phone:'',salary:''}); const [saving,setSaving]=useState(false);
  const [delDlg,setDelDlg]=useState({open:false,id:null}); const [deleting,setDeleting]=useState(false);

  const fetch = useCallback(async()=>{
    setLoading(true);
    try{ const {data}=await api.get('/admin/teachers',{params:{search,page,limit:8}}); setTeachers(data.data); setPages(data.pages); setTotal(data.total); }
    catch{ toast.error('Failed'); } finally{ setLoading(false); }
  },[search,page]);

  useEffect(()=>{fetch();},[fetch]);
  useEffect(()=>{setPage(1);},[search]);

  const openAdd  = ()=>{ setEditing(null); setForm({name:'',email:'',loginId:'',password:'',employeeId:'',department:'',qualification:'',subjects:'',phone:'',salary:''}); setModal(true); };
  const openEdit = t=>{ setEditing(t._id); setForm({name:t.user?.name||'',email:t.user?.email||'',loginId:t.user?.loginId||'',password:'',employeeId:t.employeeId||'',department:t.department||'',qualification:t.qualification||'',subjects:Array.isArray(t.subjects)?t.subjects.join(', '):'',phone:t.phone||'',salary:t.salary||''}); setModal(true); };
  const hc = e=>setForm(p=>({...p,[e.target.name]:e.target.value}));

  const handleSubmit = async e=>{ e.preventDefault(); if(!form.name||!form.email||!form.employeeId||!form.department){toast.error('Name, email, ID & dept required');return;} if(!editing&&(!form.password||form.password.length<8)){toast.error('Initial password must be at least 8 characters');return;} setSaving(true);
    try{ if(editing){await api.put(`/admin/teachers/${editing}`,form);toast.success('Updated');}else{await api.post('/admin/teachers',form);toast.success('Added');} setModal(false);fetch(); }
    catch(err){toast.error(err.response?.data?.message||'Save failed');} finally{setSaving(false);} };

  const handleDelete = async()=>{ setDeleting(true); try{await api.delete(`/admin/teachers/${delDlg.id}`);toast.success('Deleted');setDelDlg({open:false,id:null});fetch();}catch{toast.error('Failed');}finally{setDeleting(false);} };

  const initials = n=>n?.split(' ').map(c=>c[0]).join('').slice(0,2).toUpperCase()||'??';

  return (
    <div>
      <PageHeader title="Teachers" subtitle={`${total} teaching staff`} badge={{text:'STAFF',color:'purple'}}
        actions={<button className="btn btn-primary" onClick={openAdd}><FiPlus size={14}/>Add Teacher</button>}/>
      <div className="filter-row"><SearchBar value={search} onChange={setSearch} placeholder="Search by name..."/></div>
      <div className="card card-glow">
        {loading?<Skeleton/>:teachers.length===0?<EmptyState icon="👩‍🏫" title="No teachers" action={<button className="btn btn-primary" onClick={openAdd}>Add Teacher</button>}/>:(
          <div className="table-wrap"><table className="table"><thead><tr><th>Teacher</th><th>Emp ID</th><th>Department</th><th>Qualification</th><th>Classes</th><th>Actions</th></tr></thead>
            <tbody>{teachers.map(t=>(
              <tr key={t._id}>
                <td><div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}><div className="avatar avatar-md avatar-purple" style={{fontSize:'0.75rem'}}>{initials(t.user?.name)}</div><div><p style={{fontSize:'0.875rem',fontWeight:500,color:'#f1f5f9'}}>{t.user?.name}</p><p style={{fontSize:'0.75rem',color:'#64748b'}}>{t.user?.email}</p></div></div></td>
                <td><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.8rem',color:'#a78bfa'}}>{t.employeeId}</span></td>
                <td>{t.department}</td>
                <td style={{fontSize:'0.8rem',color:'#94a3b8'}}>{t.qualification||'—'}</td>
                <td><span className="badge badge-purple">{t.assignedClasses?.length||0} classes</span></td>
                <td><div style={{display:'flex',gap:'0.25rem'}}><button className="btn-icon btn-icon-purple" onClick={()=>openEdit(t)}><FiEdit2 size={14}/></button><button className="btn-icon btn-icon-red" onClick={()=>setDelDlg({open:true,id:t._id})}><FiTrash2 size={14}/></button></div></td>
              </tr>))}</tbody></table></div>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage}/>
      <Modal isOpen={modal} onClose={()=>setModal(false)} title={editing?'Edit Teacher':'Add Teacher'} size="lg">
        <form onSubmit={handleSubmit}><div className="form-grid">
          <FormField label="Full Name" required><input name="name" value={form.name} onChange={hc} className="input"/></FormField>
          <FormField label="Email" required><input name="email" type="email" value={form.email} onChange={hc} className="input"/></FormField>
          <FormField label="Login ID (optional)"><input name="loginId" value={form.loginId} onChange={hc} className="input" placeholder="e.g. TCH-2026-01"/></FormField>
          {!editing&&<FormField label="Initial Password" required><input name="password" type="password" value={form.password} onChange={hc} className="input" placeholder="Minimum 8 characters" minLength={8} required/></FormField>}
          <FormField label="Employee ID" required><input name="employeeId" value={form.employeeId} onChange={hc} className="input" placeholder="EMP001"/></FormField>
          <FormField label="Department" required><select name="department" value={form.department} onChange={hc} className="input"><option value="">Select</option>{DEPTS.map(d=><option key={d}>{d}</option>)}</select></FormField>
          <FormField label="Subjects (comma-separated)"><input name="subjects" value={form.subjects} onChange={hc} className="input" placeholder="Mathematics, Physics"/></FormField>
          <FormField label="Qualification"><input name="qualification" value={form.qualification} onChange={hc} className="input" placeholder="MSc Mathematics"/></FormField>
          <FormField label="Phone"><input name="phone" value={form.phone} onChange={hc} className="input"/></FormField>
          <FormField label="Salary (₹)"><input name="salary" type="number" value={form.salary} onChange={hc} className="input" placeholder="45000"/></FormField>
        </div>
        <div className="flex gap-3" style={{marginTop:'1rem'}}><button type="button" onClick={()=>setModal(false)} className="btn btn-ghost flex-1">Cancel</button><button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving?<div className="spinner spinner-sm"/>:(editing?'Save Changes':'Add Teacher')}</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={delDlg.open} onClose={()=>setDelDlg({open:false,id:null})} onConfirm={handleDelete} title="Delete Teacher" message="Permanently delete this teacher?" loading={deleting}/>
    </div>
  );
}
