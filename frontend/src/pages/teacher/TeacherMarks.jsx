import React, { useEffect, useState, useCallback } from 'react';
import { FiUpload, FiEye } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader, Skeleton, EmptyState, GradeBadge, FormField } from '../../components/shared/UI';

const EXAM_TYPES = ['Unit Test','Mid Term','Final Term','Assignment','Quiz'];
const SUBJECTS   = ['Mathematics','Science','Physics','Chemistry','English','Hindi','Social Studies','Computer Science'];
const TERMS      = ['Term 1','Term 2','Term 3','Annual'];

export default function TeacherMarks() {
  const [tab,       setTab]       = useState('upload');
  const [classes,   setClasses]   = useState([]);
  const [students,  setStudents]  = useState([]);
  const [classId,   setClassId]   = useState('');
  const [meta,      setMeta]      = useState({ subject:'', examType:'Unit Test', maxMarks:100, term:'Term 1', examDate: new Date().toISOString().split('T')[0] });
  const [marks,     setMarks]     = useState({});
  const [saving,    setSaving]    = useState(false);
  const [viewMarks, setViewMarks] = useState([]);
  const [viewLoading,setViewLoading]=useState(false);
  const [viewFilter,setViewFilter]=useState({ classId:'', subject:'', examType:'' });

  useEffect(() => {
    api.get('/teacher/dashboard').then(r => {
      const cls = r.data.data?.teacher?.assignedClasses || [];
      setClasses(cls);
      if (cls.length > 0) { setClassId(cls[0]._id); setViewFilter(p=>({...p,classId:cls[0]._id})); }
    }).catch(()=>{});
  }, []);

  useEffect(() => {
    if (!classId) return;
    api.get('/teacher/students').then(r => {
      const list = r.data.data.filter(s => s.class?._id === classId || s.class === classId);
      setStudents(list);
      const init = {};
      list.forEach(s => { init[s._id] = { obtained:'', remarks:'' }; });
      setMarks(init);
    }).catch(()=>{});
  }, [classId]);

  const setM = (id, field, val) => setMarks(p => ({ ...p, [id]: { ...p[id], [field]: val } }));
  const metaChange = e => setMeta(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleUpload = async () => {
    if (!classId || !meta.subject) { toast.error('Select class and subject'); return; }
    const max = Number(meta.maxMarks);
    if (!max || max <= 0) { toast.error('Max marks must be greater than 0'); return; }
    const entered = students.filter(s => marks[s._id]?.obtained !== '');
    if (!entered.length) { toast.error('Enter at least one mark'); return; }
    for (const s of entered) {
      const val = Number(marks[s._id].obtained);
      if (Number.isNaN(val) || val < 0 || val > max) {
        toast.error(`Marks for ${s.user?.name || s.rollNumber} must be between 0 and ${max}`);
        return;
      }
    }
    const records = entered.map(s => ({
      studentId: s._id,
      obtainedMarks: Number(marks[s._id].obtained),
      remarks: marks[s._id].remarks || '',
    }));
    setSaving(true);
    try {
      await api.post('/teacher/marks', { classId, ...meta, maxMarks: max, records });
      toast.success(`${records.length} marks uploaded ✅`);
      const init = {};
      students.forEach(s => { init[s._id] = { obtained:'', remarks:'' }; });
      setMarks(init);
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed'); }
    finally { setSaving(false); }
  };

  const loadViewMarks = useCallback(async () => {
    if (!viewFilter.classId) { toast.error('Select a class'); return; }
    setViewLoading(true);
    try {
      const { data } = await api.get('/teacher/marks', { params: viewFilter });
      setViewMarks(data.data);
    } catch { toast.error('Failed to load'); }
    finally { setViewLoading(false); }
  }, [viewFilter]);

  useEffect(() => {
    if (tab === 'view' && viewFilter.classId) {
      loadViewMarks();
    }
  }, [tab, viewFilter.classId, loadViewMarks]);

  const initials = n => n?.split(' ').map(c=>c[0]).join('').slice(0,2).toUpperCase()||'??';

  return (
    <div>
      <PageHeader title="Marks Management" subtitle="Upload and review student marks" badge={{ text:'GRADES', color:'purple' }} />

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn${tab==='upload'?' active':''}`} onClick={()=>setTab('upload')}>⬆ Upload Marks</button>
        <button className={`tab-btn${tab==='view'?' active':''}`}   onClick={()=>setTab('view')}>👁 View Marks</button>
      </div>

      {/* ── Upload Tab ────────────────────────────────── */}
      {tab === 'upload' && (
        <div>
          {/* Exam details */}
          <div className="card card-glow mb-5" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Exam Details</h3>
            <div className="form-grid">
              <FormField label="Class">
                <select value={classId} onChange={e=>setClassId(e.target.value)} className="input">
                  <option value="">Select class</option>
                  {classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </FormField>
              <FormField label="Subject">
                <select name="subject" value={meta.subject} onChange={metaChange} className="input">
                  <option value="">Select subject</option>
                  {SUBJECTS.map(s=><option key={s}>{s}</option>)}
                </select>
              </FormField>
              <FormField label="Exam Type">
                <select name="examType" value={meta.examType} onChange={metaChange} className="input">
                  {EXAM_TYPES.map(t=><option key={t}>{t}</option>)}
                </select>
              </FormField>
              <FormField label="Max Marks">
                <input name="maxMarks" type="number" value={meta.maxMarks} onChange={metaChange} className="input" min="1" />
              </FormField>
              <FormField label="Term">
                <select name="term" value={meta.term} onChange={metaChange} className="input">
                  {TERMS.map(t=><option key={t}>{t}</option>)}
                </select>
              </FormField>
              <FormField label="Exam Date">
                <input name="examDate" type="date" value={meta.examDate} onChange={metaChange} className="input" />
              </FormField>
            </div>
          </div>

          {/* Marks entry */}
          <div className="card card-glow mb-4">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'1rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9' }}>Enter Marks</h3>
              <span style={{ fontSize:'0.75rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>{students.length} students</span>
            </div>
            {students.length === 0 ? <EmptyState icon="📝" title="Select a class above" /> : (
              <div>
                {students.map((s, idx) => {
                  const rec = marks[s._id] || { obtained:'', remarks:'' };
                  const num = Number(rec.obtained);
                  const pct = rec.obtained !== '' && num >= 0 && num <= meta.maxMarks
                    ? ((num / meta.maxMarks) * 100).toFixed(0) : null;
                  return (
                    <div key={s._id} style={{ display:'flex', flexWrap:'wrap', alignItems:'center', gap:'0.75rem', padding:'0.75rem 1.25rem', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ fontSize:'0.72rem', color:'#475569', fontFamily:"'JetBrains Mono',monospace", width:'22px', textAlign:'right', flexShrink:0 }}>{idx+1}</span>
                      <div className="avatar avatar-sm avatar-purple" style={{ fontSize:'0.65rem', flexShrink:0 }}>{initials(s.user?.name)}</div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontSize:'0.875rem', fontWeight:500, color:'#f1f5f9' }}>{s.user?.name}</p>
                        <p style={{ fontSize:'0.7rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>{s.rollNumber}</p>
                      </div>
                      <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexShrink:0 }}>
                        <input type="number" min="0" max={meta.maxMarks} placeholder={`/ ${meta.maxMarks}`}
                          value={rec.obtained} onChange={e=>setM(s._id,'obtained',e.target.value)}
                          className="input" style={{ width:'90px', textAlign:'center', fontFamily:"'JetBrains Mono',monospace", padding:'0.375rem 0.625rem' }}
                        />
                        {pct !== null && <span style={{ fontSize:'0.75rem', fontFamily:"'JetBrains Mono',monospace", color: pct>=80?'#34d399':pct>=60?'#00e5ff':'#fbbf24', width:'36px' }}>{pct}%</span>}
                        <input type="text" placeholder="Remark" value={rec.remarks} onChange={e=>setM(s._id,'remarks',e.target.value)}
                          className="input" style={{ width:'140px', fontSize:'0.8rem', padding:'0.375rem 0.625rem' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div style={{ display:'flex', justifyContent:'flex-end' }}>
            <button className="btn btn-primary" onClick={handleUpload} disabled={saving || students.length===0}>
              {saving ? <div className="spinner spinner-sm" /> : <FiUpload size={14} />}
              Upload Marks
            </button>
          </div>
        </div>
      )}

      {/* ── View Tab ───────────────────────────────────── */}
      {tab === 'view' && (
        <div>
          <div className="filter-row">
            <select value={viewFilter.classId} onChange={e=>setViewFilter(p=>({...p,classId:e.target.value}))} className="input" style={{width:'180px'}}>
              <option value="">Select class</option>
              {classes.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select value={viewFilter.subject} onChange={e=>setViewFilter(p=>({...p,subject:e.target.value}))} className="input" style={{width:'160px'}}>
              <option value="">All Subjects</option>
              {SUBJECTS.map(s=><option key={s}>{s}</option>)}
            </select>
            <select value={viewFilter.examType} onChange={e=>setViewFilter(p=>({...p,examType:e.target.value}))} className="input" style={{width:'140px'}}>
              <option value="">All Types</option>
              {EXAM_TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
            <button className="btn btn-ghost" onClick={loadViewMarks}><FiEye size={14}/> Load</button>
          </div>

          <div className="card card-glow">
            {viewLoading ? <Skeleton /> : viewMarks.length===0 ? (
              <EmptyState icon="📊" title="No marks found" subtitle="Select filters and click Load" />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Student</th><th>Subject</th><th>Exam Type</th><th>Score</th><th>Grade</th><th>Date</th></tr></thead>
                  <tbody>
                    {viewMarks.map(m => (
                      <tr key={m._id}>
                        <td style={{ fontWeight:500, color:'#f1f5f9' }}>{m.student?.user?.name}</td>
                        <td style={{ fontSize:'0.85rem' }}>{m.subject}</td>
                        <td><span className="badge badge-purple">{m.examType}</span></td>
                        <td><span style={{ fontFamily:"'JetBrains Mono',monospace", color:'#00e5ff' }}>{m.obtainedMarks}/{m.maxMarks}</span></td>
                        <td><GradeBadge grade={m.grade} /></td>
                        <td style={{ fontSize:'0.8rem', color:'#94a3b8' }}>{new Date(m.examDate).toLocaleDateString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
