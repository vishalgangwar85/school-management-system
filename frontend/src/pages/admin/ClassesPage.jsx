import React, { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader, Modal, ConfirmDialog, Skeleton, EmptyState, FormField } from '../../components/shared/UI';

const GRADES = ['Pre-Primary','Nursery','KG','1','2','3','4','5','6','7','8','9','10','11','12'];

export default function ClassesPage() {
  const [classes,setClasses]=useState([]); const [loading,setLoading]=useState(true);
  const [teachers,setTeachers]=useState([]); const [sessions,setSessions]=useState([]);
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({name:'',grade:'',section:'',subject:'',room:'',teacher:'',classTeacher:'',academicSession:''}); const [saving,setSaving]=useState(false);
  const [delDlg,setDelDlg]=useState({open:false,id:null});

  const fetch = useCallback(async()=>{
    setLoading(true);
    try{
      const [cr,tr,sr]=await Promise.all([
        api.get('/admin/classes'),
        api.get('/admin/teachers',{params:{limit:100}}),
        api.get('/admin/academic/sessions').catch(()=>({data:{data:[]}})),
      ]);
      setClasses(cr.data.data); setTeachers(tr.data.data); setSessions(sr.data.data||[]);
    }catch{ toast.error('Failed to load'); } finally{ setLoading(false); }
  },[]);

  useEffect(()=>{fetch();},[fetch]);

  const openAdd  = ()=>{ const cur=sessions.find(s=>s.isCurrent); setEditing(null); setForm({name:'',grade:'',section:'',subject:'',room:'',teacher:'',classTeacher:'',academicSession:cur?._id||''}); setModal(true); };
  const openEdit = c =>{ setEditing(c._id); setForm({name:c.name,grade:c.grade,section:c.section,subject:c.subject||'',room:c.room||'',teacher:c.teacher?._id||'',classTeacher:c.classTeacher?._id||'',academicSession:c.academicSession?._id||c.academicSession||''}); setModal(true); };
  const hc = e=>setForm(p=>({...p,[e.target.name]:e.target.value}));

  const handleSubmit = async e=>{ e.preventDefault(); if(!form.name||!form.grade||!form.section){toast.error('Name, grade & section required');return;} setSaving(true);
    try{ if(editing){await api.put(`/admin/classes/${editing}`,form);toast.success('Updated');}else{await api.post('/admin/classes',form);toast.success('Created');} setModal(false);fetch(); }
    catch(err){toast.error(err.response?.data?.message||'Save failed');} finally{setSaving(false);} };

  const handleDelete = async()=>{ try{await api.delete(`/admin/classes/${delDlg.id}`);toast.success('Deleted');setDelDlg({open:false,id:null});fetch();}catch{toast.error('Failed');} };

  return (
    <div>
      <PageHeader title="Classes" subtitle={`${classes.length} active classes`} badge={{text:'ROOMS',color:'pink'}}
        actions={<button className="btn btn-primary" onClick={openAdd}><FiPlus size={14}/>New Class</button>}/>

      {loading?<Skeleton/>:(
        <div className="page-grid grid-auto">
          {classes.map(c=>(
            <div key={c._id} className="card card-hover" style={{padding:'1.25rem',border:'1px solid rgba(255,255,255,0.06)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'0.75rem'}}>
                <div>
                  <h3 style={{fontFamily:"'Space Grotesk',sans-serif",fontWeight:600,color:'#f1f5f9',marginBottom:'0.2rem'}}>{c.name}</h3>
                  <p style={{fontSize:'0.75rem',color:'#64748b'}}>{c.subject||'General'}</p>
                </div>
                <div style={{display:'flex',gap:'0.25rem'}}>
                  <button className="btn-icon btn-icon-cyan" onClick={()=>openEdit(c)}><FiEdit2 size={13}/></button>
                  <button className="btn-icon btn-icon-red" onClick={()=>setDelDlg({open:true,id:c._id})}><FiTrash2 size={13}/></button>
                </div>
              </div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <span className="badge badge-pink">Grade {c.grade}-{c.section}</span>
                {c.room&&<span style={{fontSize:'0.7rem',color:'#64748b',fontFamily:"'JetBrains Mono',monospace"}}>Room {c.room}</span>}
              </div>
              {c.teacher&&<p style={{fontSize:'0.75rem',color:'#64748b',marginTop:'0.625rem',paddingTop:'0.625rem',borderTop:'1px solid rgba(255,255,255,0.04)'}}>Subject Teacher: {c.teacher?.user?.name||'Unassigned'}</p>}
              {c.classTeacher&&<p style={{fontSize:'0.75rem',color:'#38bdf8',marginTop:'0.25rem'}}>Class Teacher: {c.classTeacher?.user?.name||'Unassigned'}</p>}
              {c.academicSession?.name&&<p style={{fontSize:'0.72rem',color:'#94a3b8',marginTop:'0.2rem'}}>Session: {c.academicSession.name}</p>}
            </div>
          ))}
          {classes.length===0&&<EmptyState icon="🏫" title="No classes yet" action={<button className="btn btn-primary" onClick={openAdd}>Create Class</button>}/>}
        </div>
      )}

      <Modal isOpen={modal} onClose={()=>setModal(false)} title={editing?'Edit Class':'New Class'}>
        <form onSubmit={handleSubmit}>
          <FormField label="Class Name" required><input name="name" value={form.name} onChange={hc} className="input" placeholder="Class 10-A"/></FormField>
          <div className="form-grid">
            <FormField label="Grade" required><select name="grade" value={form.grade} onChange={hc} className="input"><option value="">Select</option>{GRADES.map(g=><option key={g}>{g}</option>)}</select></FormField>
            <FormField label="Section" required><select name="section" value={form.section} onChange={hc} className="input"><option value="">Select</option>{['A','B','C','D'].map(s=><option key={s}>{s}</option>)}</select></FormField>
          </div>
          <FormField label="Subject"><input name="subject" value={form.subject} onChange={hc} className="input" placeholder="Mathematics"/></FormField>
          <FormField label="Room"><input name="room" value={form.room} onChange={hc} className="input" placeholder="101"/></FormField>
          <div className="form-grid">
            <FormField label="Subject Teacher"><select name="teacher" value={form.teacher} onChange={hc} className="input"><option value="">Select teacher</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.user?.name} — {t.department}</option>)}</select></FormField>
            <FormField label="Class Teacher"><select name="classTeacher" value={form.classTeacher} onChange={hc} className="input"><option value="">Select class teacher</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.user?.name} — {t.department}</option>)}</select></FormField>
          </div>
          {sessions.length>0&&<FormField label="Academic Session"><select name="academicSession" value={form.academicSession} onChange={hc} className="input"><option value="">Default / Unassigned</option>{sessions.map(s=><option key={s._id} value={s._id}>{s.name}{s.isCurrent?' (Current)':''}</option>)}</select></FormField>}
          <div className="flex gap-3" style={{marginTop:'1rem'}}><button type="button" onClick={()=>setModal(false)} className="btn btn-ghost flex-1">Cancel</button><button type="submit" disabled={saving} className="btn btn-primary flex-1">{saving?<div className="spinner spinner-sm"/>:'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={delDlg.open} onClose={()=>setDelDlg({open:false,id:null})} onConfirm={handleDelete} title="Delete Class" message="Delete this class?"/>
    </div>
  );
}
