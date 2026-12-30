import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader, SearchBar, Modal, ConfirmDialog, Skeleton, EmptyState, Pagination, StatusBadge, FormField } from '../../components/shared/UI';

const GRADES = ['Pre-Primary','Nursery','KG','1','2','3','4','5','6','7','8','9','10','11','12'];
const EF = { name:'',email:'',loginId:'',password:'',rollNumber:'',grade:'',section:'',classId:'',phone:'',address:'',parentName:'',parentPhone:'',gender:'',feeStatus:'pending' };

export default function StudentsPage() {
  const [students,setStudents]=useState([]); const [loading,setLoading]=useState(true);
  const [search,setSearch]=useState(''); const [grade,setGrade]=useState('');
  const [page,setPage]=useState(1); const [pages,setPages]=useState(1); const [total,setTotal]=useState(0);
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const [form,setForm]=useState(EF); const [saving,setSaving]=useState(false);
  const [delDlg,setDelDlg]=useState({open:false,id:null}); const [deleting,setDeleting]=useState(false);
  const [classes,setClasses]=useState([]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const {data} = await api.get('/admin/students',{params:{search,grade,page,limit:8}});
      setStudents(data.data); setPages(data.pages); setTotal(data.total);
    } catch { toast.error('Failed to load students'); } finally { setLoading(false); }
  },[search,grade,page]);

  useEffect(()=>{ fetchStudents(); },[fetchStudents]);
  useEffect(()=>{ api.get('/admin/classes').then(r=>setClasses(r.data.data)).catch(()=>{}); },[]);
  useEffect(()=>{ setPage(1); },[search,grade]);

  const openAdd  = () => { setEditing(null); setForm(EF); setModal(true); };
  const openEdit = s => {
    setEditing(s._id);
    setForm({ name:s.user?.name||'', email:s.user?.email||'', loginId:s.user?.loginId||'', password:'', rollNumber:s.rollNumber||'', grade:s.grade||'', section:s.section||'', classId:s.class?._id||'', phone:s.phone||'', address:s.address||'', parentName:s.parentName||'', parentPhone:s.parentPhone||'', gender:s.gender||'', feeStatus:s.feeStatus||'pending' });
    setModal(true);
  };

  const hc = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name||!form.email||!form.rollNumber||!form.grade||!form.section){toast.error('Name, email, roll, grade & section required');return;}
    setSaving(true);
    try {
      if (editing) { await api.put(`/admin/students/${editing}`,form); toast.success('Student updated'); }
      else { if(!form.password||form.password.length<8){toast.error('Initial password must be at least 8 characters');setSaving(false);return;} await api.post('/admin/students',form); toast.success('Student added'); }
      setModal(false); fetchStudents();
    } catch(err){ toast.error(err.response?.data?.message||'Save failed'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await api.delete(`/admin/students/${delDlg.id}`); toast.success('Deleted'); setDelDlg({open:false,id:null}); fetchStudents(); }
    catch { toast.error('Delete failed'); } finally { setDeleting(false); }
  };

  const initials = n => n?.split(' ').map(c=>c[0]).join('').slice(0,2).toUpperCase()||'??';
  const avatarColors = ['avatar-cyan','avatar-purple','avatar-pink','avatar-green','avatar-amber'];
  const ac = n => avatarColors[(n?.charCodeAt(0)||0)%avatarColors.length];

  return (
    <div>
      <PageHeader title="Students" subtitle={`${total} enrolled`} badge={{text:'CRUD',color:'cyan'}}
        actions={<button className="btn btn-primary" onClick={openAdd}><FiPlus size={14}/>Add Student</button>} />

      <div className="filter-row">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name or roll..." />
        <select value={grade} onChange={e=>setGrade(e.target.value)} className="input" style={{width:'140px'}}>
          <option value="">All Grades</option>
          {GRADES.map(g=><option key={g} value={g}>Grade {g}</option>)}
        </select>
        <button className="btn btn-ghost" onClick={fetchStudents}><FiRefreshCw size={14}/>Refresh</button>
      </div>

      <div className="card card-glow">
        {loading ? <Skeleton lines={5}/> : students.length===0 ? (
          <EmptyState icon="👨‍🎓" title="No students found" action={<button className="btn btn-primary" onClick={openAdd}>Add Student</button>}/>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Roll No</th><th>Grade</th><th>Parent</th><th>Fee Status</th><th>Actions</th></tr></thead>
              <tbody>
                {students.map(s=>(
                  <tr key={s._id}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                        <div className={`avatar avatar-md ${ac(s.user?.name)}`} style={{fontSize:'0.75rem'}}>{initials(s.user?.name)}</div>
                        <div><p style={{fontSize:'0.875rem',fontWeight:500,color:'#f1f5f9'}}>{s.user?.name}</p><p style={{fontSize:'0.75rem',color:'#64748b'}}>{s.user?.email}</p></div>
                      </div>
                    </td>
                    <td><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'0.8rem',color:'#00e5ff'}}>{s.rollNumber}</span></td>
                    <td>{s.grade}-{s.section}</td>
                    <td><p style={{fontSize:'0.8rem',color:'#cbd5e1'}}>{s.parentName||'—'}</p><p style={{fontSize:'0.7rem',color:'#64748b'}}>{s.parentPhone}</p></td>
                    <td><StatusBadge status={s.feeStatus||'pending'}/></td>
                    <td>
                      <div style={{display:'flex',gap:'0.25rem'}}>
                        <button className="btn-icon btn-icon-cyan" onClick={()=>openEdit(s)}><FiEdit2 size={14}/></button>
                        <button className="btn-icon btn-icon-red" onClick={()=>setDelDlg({open:true,id:s._id})}><FiTrash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage}/>

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={editing?'Edit Student':'Add Student'} size="lg">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <FormField label="Full Name" required><input name="name" value={form.name} onChange={hc} className="input" placeholder="John Doe"/></FormField>
            <FormField label="Email" required><input name="email" type="email" value={form.email} onChange={hc} className="input" placeholder="student@school.edu"/></FormField>
            <FormField label="Login ID (optional)"><input name="loginId" value={form.loginId} onChange={hc} className="input" placeholder="e.g. STU-2026-01"/></FormField>
            {!editing&&<FormField label="Initial Password" required><input name="password" type="password" value={form.password} onChange={hc} className="input" placeholder="Minimum 8 characters" minLength={8}/></FormField>}
            <FormField label="Roll Number" required><input name="rollNumber" value={form.rollNumber} onChange={hc} className="input" placeholder="STU001"/></FormField>
            <FormField label="Grade" required><select name="grade" value={form.grade} onChange={hc} className="input"><option value="">Select</option>{GRADES.map(g=><option key={g}>{g}</option>)}</select></FormField>
            <FormField label="Section" required><select name="section" value={form.section} onChange={hc} className="input"><option value="">Select</option>{['A','B','C','D'].map(s=><option key={s}>{s}</option>)}</select></FormField>
            <FormField label="Class"><select name="classId" value={form.classId} onChange={hc} className="input"><option value="">Assign class</option>{classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></FormField>
            <FormField label="Gender"><select name="gender" value={form.gender} onChange={hc} className="input"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></FormField>
            <FormField label="Phone"><input name="phone" value={form.phone} onChange={hc} className="input" placeholder="9876543210"/></FormField>
            <FormField label="Parent Name"><input name="parentName" value={form.parentName} onChange={hc} className="input"/></FormField>
            <FormField label="Parent Phone"><input name="parentPhone" value={form.parentPhone} onChange={hc} className="input"/></FormField>
            {editing&&<FormField label="Fee Status"><select name="feeStatus" value={form.feeStatus} onChange={hc} className="input"><option value="pending">Pending</option><option value="paid">Paid</option><option value="partial">Partial</option></select></FormField>}
            <FormField label="Address" className="col-span-2"><input name="address" value={form.address} onChange={hc} className="input" placeholder="City, State"/></FormField>
          </div>
          <div className="flex gap-3" style={{marginTop:'1rem'}}>
            <button type="button" onClick={()=>setModal(false)} className="btn btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">
              {saving?<div className="spinner spinner-sm"/>:(editing?'Save Changes':'Add Student')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={delDlg.open} onClose={()=>setDelDlg({open:false,id:null})} onConfirm={handleDelete}
        title="Delete Student" message="This will permanently delete the student and all their data." loading={deleting}/>
    </div>
  );
}
