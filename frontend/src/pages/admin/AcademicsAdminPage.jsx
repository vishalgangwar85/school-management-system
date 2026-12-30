import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiAward, FiBook, FiCheck, FiDollarSign, FiLayers, FiPlus, FiTrash2, FiUsers, FiX } from 'react-icons/fi';
import api from '../../utils/api';
import { CmsModal, MediaUploadInput, formatDateInput, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

const TABS = [
  { id: 'sessions', label: 'Sessions & Promotion' },
  { id: 'syllabus', label: 'Syllabus Management' },
  { id: 'exams', label: 'Exams & Results' },
  { id: 'personnel', label: 'Staff Attendance & Leaves' },
  { id: 'fees', label: 'Fee Structures & Reports' },
];

export default function AcademicsAdminPage() {
  const [tab, setTab] = useState('sessions');
  const [loading, setLoading] = useState(true);

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [syllabi, setSyllabi] = useState([]);
  const [exams, setExams] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [feeStructures, setFeeStructures] = useState([]);

  // Session form + promotion
  const [sessionForm, setSessionForm] = useState({ name: '', startDate: '', endDate: '', isCurrent: true });
  const [promote, setPromote] = useState({ fromClassId: '', toClassId: '' });
  const [promotePreview, setPromotePreview] = useState(null);

  // Syllabus modal
  const [sylModal, setSylModal] = useState(false);
  const [sylForm, setSylForm] = useState({
    classId: '', subject: '', teacher: '', academicSession: '', title: '', description: '', documentUrl: '',
    chapters: [{ chapterNumber: 1, unitName: 'Unit 1', title: '', learningObjectives: '', topics: '' }],
  });

  // Exam modal
  const [examModal, setExamModal] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '', examType: 'Unit Test', term: 'Term 1', academicYear: '', classId: '', startDate: '', endDate: '',
    schedules: [{ subject: '', date: '', startTime: '09:00 AM', endTime: '12:00 PM', maxMarks: 100, passMarks: 33, room: '' }],
  });

  // Staff Attendance
  const [attDate, setAttDate] = useState(formatDateInput(new Date()));
  const [personnel, setPersonnel] = useState([]);
  const [staffAttMap, setStaffAttMap] = useState({});

  // Student monthly attendance report
  const [attMonth, setAttMonth] = useState(new Date().getMonth() + 1);
  const [attYear, setAttYear] = useState(new Date().getFullYear());
  const [attReport, setAttReport] = useState([]);

  // Fee structure form
  const [fsForm, setFsForm] = useState({
    name: '', grade: '10', academicYear: '', items: [{ category: 'tuition', label: 'Tuition Fee', amount: 0, frequency: 'Annual' }],
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [clsRes, tchRes, sesRes, sylRes, exRes, lvRes, fsRes] = await Promise.all([
        api.get('/admin/classes'),
        api.get('/admin/teachers', { params: { limit: 100 } }),
        api.get('/admin/academic/sessions'),
        api.get('/admin/academic/syllabus'),
        api.get('/admin/academic/exams'),
        api.get('/admin/academic/leaves'),
        api.get('/admin/academic/fee-structures'),
      ]);
      const clsList = clsRes.data?.data || [];
      setClasses(clsList);
      setTeachers(tchRes.data?.data || []);
      setSessions(sesRes.data?.data || []);
      setSyllabi(sylRes.data?.data || []);
      setExams(exRes.data?.data || []);
      setLeaves(lvRes.data?.data || []);
      setFeeStructures(fsRes.data?.data || []);
      if (clsList.length > 0) {
        setSylForm((p) => (p.classId ? p : { ...p, classId: clsList[0]._id }));
        setExamForm((p) => (p.classId ? p : { ...p, classId: clsList[0]._id }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load academic records');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStaffAttendance = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/academic/staff-attendance', { params: { date: attDate } });
      const list = data?.data?.personnel || [];
      const recs = data?.data?.records || [];
      setPersonnel(list);
      const map = {};
      for (const p of list) map[p._id] = 'present';
      for (const r of recs) map[r.user] = r.status;
      setStaffAttMap(map);
    } catch {}
  }, [attDate]);

  const loadAttendanceReport = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/academic/attendance-report', { params: { month: attMonth, year: attYear } });
      setAttReport(data?.data || []);
    } catch {}
  }, [attMonth, attYear]);

  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => { loadStaffAttendance(); }, [loadStaffAttendance]);
  useEffect(() => { loadAttendanceReport(); }, [loadAttendanceReport]);

  const createSession = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/academic/sessions', sessionForm);
      toast.success('Academic session created');
      setSessionForm({ name: '', startDate: '', endDate: '', isCurrent: false });
      loadAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const runPromotion = async (dryRun) => {
    try {
      const { data } = await api.post('/admin/academic/promote', { ...promote, dryRun });
      if (dryRun) {
        setPromotePreview(data.data);
      } else {
        toast.success(data.message || 'Students promoted');
        setPromotePreview(null);
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Promotion failed'); }
  };

  const saveSyllabus = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...sylForm,
        chapters: sylForm.chapters
          .filter((c) => c.title.trim())
          .map((c, idx) => ({
            chapterNumber: Number(c.chapterNumber) || idx + 1,
            unitName: c.unitName,
            title: c.title.trim(),
            learningObjectives: String(c.learningObjectives || '').split(',').map((s) => s.trim()).filter(Boolean),
            topics: String(c.topics || '').split(',').map((s) => s.trim()).filter(Boolean),
            status: 'pending',
          })),
      };
      await api.post('/admin/academic/syllabus', payload);
      toast.success('Syllabus created');
      setSylModal(false);
      loadAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const saveExam = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...examForm,
        schedules: examForm.schedules.filter((s) => s.subject.trim() && s.date),
      };
      await api.post('/admin/academic/exams', payload);
      toast.success('Exam created');
      setExamModal(false);
      loadAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const toggleExamPublish = async (exam) => {
    try {
      await api.patch(`/admin/academic/exams/${exam._id}/publish`, { isPublished: !exam.isPublished });
      toast.success(exam.isPublished ? 'Exam results unpublished' : 'Exam results published');
      loadAll();
    } catch { toast.error('Update failed'); }
  };

  const saveStaffAttendance = async () => {
    try {
      const records = personnel.map((p) => ({
        userId: p._id,
        role: p.role,
        status: staffAttMap[p._id] || 'present',
      }));
      await api.post('/admin/academic/staff-attendance', { date: attDate, records });
      toast.success('Staff/Teacher attendance saved');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const reviewLeave = async (id, status) => {
    try {
      await api.patch(`/admin/academic/leaves/${id}`, { status });
      toast.success(`Leave ${status}`);
      loadAll();
    } catch { toast.error('Failed'); }
  };

  const saveFeeStructure = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/academic/fee-structures', {
        ...fsForm,
        items: fsForm.items.filter((i) => i.label.trim()).map((i) => ({ ...i, amount: Number(i.amount) || 0 })),
      });
      toast.success('Fee structure created');
      setFsForm({ name: '', grade: '10', academicYear: '', items: [{ category: 'tuition', label: 'Tuition Fee', amount: 0, frequency: 'Annual' }] });
      loadAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiLayers className="text-cyan" size={20} />
            <h1 className="page-title">Academic ERP Operations</h1>
          </div>
          <p className="page-sub">Manage academic sessions, promotions, syllabus chapters, exam date sheets, staff attendance, leaves, and fee structures.</p>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
      ) : (
        <>
          {tab === 'sessions' && (
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>Academic Sessions</h3>
                <form onSubmit={createSession} style={{ marginBottom: '1.25rem' }}>
                  <div className="form-grid">
                    <div className="field"><label className="field-label">Session Name *</label><input className="input" required placeholder="2026-2027" value={sessionForm.name} onChange={(e) => setSessionForm((p) => ({ ...p, name: e.target.value }))} /></div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }} className="text-sm text-slate-300"><input type="checkbox" checked={sessionForm.isCurrent} onChange={(e) => setSessionForm((p) => ({ ...p, isCurrent: e.target.checked }))} /> Active Current Session</label>
                    <div className="field"><label className="field-label">Start Date *</label><input type="date" className="input" required value={sessionForm.startDate} onChange={(e) => setSessionForm((p) => ({ ...p, startDate: e.target.value }))} /></div>
                    <div className="field"><label className="field-label">End Date *</label><input type="date" className="input" required value={sessionForm.endDate} onChange={(e) => setSessionForm((p) => ({ ...p, endDate: e.target.value }))} /></div>
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm"><FiPlus /> Save Session</button>
                </form>

                {sessions.map((s) => (
                  <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, marginBottom: '0.5rem' }}>
                    <div>
                      <div className="font-medium text-white">{s.name} {s.isCurrent && <span className="badge badge-green">Current</span>}</div>
                      <div className="text-xs text-slate-400">{formatDisplayDate(s.startDate)} – {formatDisplayDate(s.endDate)}</div>
                    </div>
                    <button type="button" className="btn-icon btn-icon-red" onClick={() => api.delete(`/admin/academic/sessions/${s._id}`).then(loadAll)}><FiTrash2 size={14} /></button>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>Batch Class Promotion</h3>
                <div className="field">
                  <label className="field-label">From Current Class</label>
                  <select className="input" value={promote.fromClassId} onChange={(e) => setPromote((p) => ({ ...p, fromClassId: e.target.value }))}>
                    <option value="">Select class</option>
                    {classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Promote To Target Class</label>
                  <select className="input" value={promote.toClassId} onChange={(e) => setPromote((p) => ({ ...p, toClassId: e.target.value }))}>
                    <option value="">Select target class</option>
                    {classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => runPromotion(true)}>Preview Count (Dry Run)</button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => runPromotion(false)}>Promote Students</button>
                </div>
                {promotePreview && (
                  <div style={{ marginTop: '1rem', padding: '0.85rem', border: '1px solid rgba(0,229,255,0.25)', borderRadius: 8 }} className="text-sm text-cyan">
                    Preview: <strong>{promotePreview.eligibleCount}</strong> student(s) in {promotePreview.fromClass} will move to {promotePreview.toClass} (Grade {promotePreview.targetGrade}-{promotePreview.targetSection}).
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'syllabus' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white"><FiBook style={{ verticalAlign: 'middle', marginRight: 6 }} />Class & Subject Syllabi ({syllabi.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setSylModal(true)}><FiPlus /> Add Syllabus</button>
              </div>
              {syllabi.length === 0 ? <div className="empty"><div className="empty-title">No syllabus created yet</div></div> : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Title & Subject</th><th>Class</th><th>Chapters</th><th>Document</th><th>Actions</th></tr></thead>
                    <tbody>
                      {syllabi.map((s) => {
                        const completed = (s.chapters || []).filter((c) => c.status === 'completed').length;
                        return (
                          <tr key={s._id}>
                            <td><div className="font-medium text-white">{s.title}</div><div className="text-xs text-cyan">{s.subject}</div></td>
                            <td>{s.class?.name || s.grade}</td>
                            <td>{completed}/{(s.chapters || []).length} completed</td>
                            <td>{s.documentUrl ? <a href={s.documentUrl} target="_blank" rel="noreferrer" className="text-cyan text-xs">Open PDF</a> : '—'}</td>
                            <td><button type="button" className="btn-icon btn-icon-red" onClick={() => api.delete(`/admin/academic/syllabus/${s._id}`).then(loadAll)}><FiTrash2 size={14} /></button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'exams' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white"><FiAward style={{ verticalAlign: 'middle', marginRight: 6 }} />Examinations & Result Publication ({exams.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setExamModal(true)}><FiPlus /> Create Exam</button>
              </div>
              {exams.length === 0 ? <div className="empty"><div className="empty-title">No examinations configured yet</div></div> : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Exam Title</th><th>Type / Term</th><th>Class</th><th>Papers</th><th>Result Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {exams.map((ex) => (
                        <tr key={ex._id}>
                          <td className="font-medium text-white">{ex.title}</td>
                          <td>{ex.examType} · {ex.term}</td>
                          <td>{ex.class?.name}</td>
                          <td>{(ex.schedules || []).length} subjects</td>
                          <td>
                            <button type="button" className={`badge ${ex.isPublished ? 'badge-green' : 'badge-amber'}`} style={{ cursor: 'pointer', border: 'none' }} onClick={() => toggleExamPublish(ex)}>
                              {ex.isPublished ? 'Published' : 'Draft (Click to Publish)'}
                            </button>
                          </td>
                          <td><button type="button" className="btn-icon btn-icon-red" onClick={() => api.delete(`/admin/academic/exams/${ex._id}`).then(loadAll)}><FiTrash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'personnel' && (
            <div className="grid-1" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white"><FiUsers style={{ verticalAlign: 'middle', marginRight: 6 }} />Daily Teacher & Staff Attendance</h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="date" className="input" style={{ width: 165 }} value={attDate} onChange={(e) => setAttDate(e.target.value)} />
                    <button type="button" className="btn btn-primary btn-sm" onClick={saveStaffAttendance}>Save Attendance</button>
                  </div>
                </div>
                {personnel.length === 0 ? <div className="empty"><div className="empty-title">No active teachers or staff</div></div> : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Name</th><th>Role</th><th>Status</th></tr></thead>
                      <tbody>
                        {personnel.map((p) => (
                          <tr key={p._id}>
                            <td><div className="font-medium text-white">{p.name}</div><div className="text-xs text-slate-400">{p.email}</div></td>
                            <td><span className="badge badge-purple">{p.role}</span></td>
                            <td>
                              <select className="input" style={{ width: 160 }} value={staffAttMap[p._id] || 'present'} onChange={(e) => setStaffAttMap((m) => ({ ...m, [p._id]: e.target.value }))}>
                                {['present', 'absent', 'late', 'half_day', 'on_leave'].map((st) => <option key={st} value={st}>{st}</option>)}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.85rem' }}>Leave Requests ({leaves.length})</h3>
                {leaves.length === 0 ? <div className="empty"><div className="empty-title">No leave requests submitted</div></div> : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Applicant</th><th>Type & Dates</th><th>Reason</th><th>Status</th><th>Decision</th></tr></thead>
                      <tbody>
                        {leaves.map((lv) => (
                          <tr key={lv._id}>
                            <td><div className="font-medium text-white">{lv.user?.name}</div><div className="text-xs text-slate-400">{lv.role}</div></td>
                            <td className="text-xs">{lv.leaveType} · {formatDisplayDate(lv.startDate)} – {formatDisplayDate(lv.endDate)}</td>
                            <td className="text-xs text-slate-300">{lv.reason}</td>
                            <td><span className={`badge ${lv.status === 'approved' ? 'badge-green' : lv.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{lv.status}</span></td>
                            <td>
                              <button type="button" className="btn-icon btn-icon-cyan" title="Approve" onClick={() => reviewLeave(lv._id, 'approved')}><FiCheck size={15} /></button>
                              <button type="button" className="btn-icon btn-icon-red" title="Reject" onClick={() => reviewLeave(lv._id, 'rejected')}><FiX size={15} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Student Monthly Attendance Report</h3>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="number" min={1} max={12} className="input" style={{ width: 90 }} value={attMonth} onChange={(e) => setAttMonth(e.target.value)} />
                    <input type="number" min={2020} max={2035} className="input" style={{ width: 100 }} value={attYear} onChange={(e) => setAttYear(e.target.value)} />
                  </div>
                </div>
                {attReport.length === 0 ? <div className="empty"><div className="empty-title">No attendance recorded for selected month</div></div> : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Roll</th><th>Student</th><th>Present</th><th>Absent</th><th>Late</th><th>Attendance %</th></tr></thead>
                      <tbody>
                        {attReport.map((r) => (
                          <tr key={r.studentId}>
                            <td className="font-mono text-cyan">{r.rollNumber}</td>
                            <td className="text-white">{r.name} ({r.grade}-{r.section})</td>
                            <td>{r.present}</td>
                            <td>{r.absent}</td>
                            <td>{r.late}</td>
                            <td>{r.total ? `${((r.present / r.total) * 100).toFixed(1)}%` : '0%'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'fees' && (
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              <form onSubmit={saveFeeStructure} className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}><FiDollarSign style={{ verticalAlign: 'middle', marginRight: 6 }} />Define Grade Fee Structure</h3>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Structure Title *</label><input className="input" required placeholder="Annual Standard Plan" value={fsForm.name} onChange={(e) => setFsForm((p) => ({ ...p, name: e.target.value }))} /></div>
                  <div className="field"><label className="field-label">Grade *</label><input className="input" required value={fsForm.grade} onChange={(e) => setFsForm((p) => ({ ...p, grade: e.target.value }))} /></div>
                </div>
                {fsForm.items.map((it, idx) => (
                  <div key={idx} className="form-grid" style={{ marginBottom: '0.5rem' }}>
                    <input className="input" placeholder="Fee Label" value={it.label} onChange={(e) => setFsForm((p) => ({ ...p, items: p.items.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)) }))} />
                    <input type="number" className="input" placeholder="Amount (₹)" value={it.amount} onChange={(e) => setFsForm((p) => ({ ...p, items: p.items.map((r, i) => (i === idx ? { ...r, amount: e.target.value } : r)) }))} />
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFsForm((p) => ({ ...p, items: [...p.items, { category: 'tuition', label: '', amount: 0, frequency: 'Annual' }] }))}><FiPlus /> Add Line Item</button>
                  <button type="submit" className="btn btn-primary btn-sm">Save Structure</button>
                </div>
              </form>

              <div className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>Saved Fee Structures ({feeStructures.length})</h3>
                {feeStructures.length === 0 ? <div className="empty"><div className="empty-title">No fee structures saved</div></div> : (
                  feeStructures.map((fs) => (
                    <div key={fs._id} style={{ padding: '0.75rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: '0.6rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div className="font-medium text-white">{fs.name} · Grade {fs.grade}</div>
                        <div className="text-xs text-slate-400">{(fs.items || []).map((i) => `${i.label}: ₹${i.amount}`).join(' | ')}</div>
                      </div>
                      <button type="button" className="btn-icon btn-icon-red" onClick={() => api.delete(`/admin/academic/fee-structures/${fs._id}`).then(loadAll)}><FiTrash2 size={14} /></button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}

      {sylModal && (
        <CmsModal title="Create Class Syllabus" onClose={() => setSylModal(false)}>
          <form onSubmit={saveSyllabus}>
            <div className="form-grid">
              <div className="field"><label className="field-label">Class *</label><select className="input" required value={sylForm.classId} onChange={(e) => setSylForm((p) => ({ ...p, classId: e.target.value }))}>{classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
              <div className="field"><label className="field-label">Subject *</label><input className="input" required value={sylForm.subject} onChange={(e) => setSylForm((p) => ({ ...p, subject: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Syllabus Title *</label><input className="input" required value={sylForm.title} onChange={(e) => setSylForm((p) => ({ ...p, title: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Subject Teacher</label><select className="input" value={sylForm.teacher} onChange={(e) => setSylForm((p) => ({ ...p, teacher: e.target.value }))}><option value="">Default</option>{teachers.map((t) => <option key={t._id} value={t._id}>{t.user?.name}</option>)}</select></div>
            </div>
            <MediaUploadInput label="Syllabus PDF Document (Optional)" value={sylForm.documentUrl} onChange={(u) => setSylForm((p) => ({ ...p, documentUrl: u }))} folder="syllabus" accept="application/pdf" />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label className="field-label" style={{ marginBottom: 0 }}>Units & Chapters</label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSylForm((p) => ({ ...p, chapters: [...p.chapters, { chapterNumber: p.chapters.length + 1, unitName: `Unit ${p.chapters.length + 1}`, title: '', learningObjectives: '', topics: '' }] }))}><FiPlus /> Chapter</button>
            </div>
            {sylForm.chapters.map((ch, idx) => (
              <div key={idx} className="form-grid" style={{ marginBottom: 6 }}>
                <input className="input" placeholder="Unit Name" value={ch.unitName} onChange={(e) => setSylForm((p) => ({ ...p, chapters: p.chapters.map((c, i) => (i === idx ? { ...c, unitName: e.target.value } : c)) }))} />
                <input className="input" placeholder="Chapter Title" value={ch.title} onChange={(e) => setSylForm((p) => ({ ...p, chapters: p.chapters.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c)) }))} />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setSylModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Syllabus</button>
            </div>
          </form>
        </CmsModal>
      )}

      {examModal && (
        <CmsModal title="Create Examination & Date Sheet" onClose={() => setExamModal(false)}>
          <form onSubmit={saveExam}>
            <div className="form-grid">
              <div className="field"><label className="field-label">Exam Title *</label><input className="input" required value={examForm.title} onChange={(e) => setExamForm((p) => ({ ...p, title: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Class *</label><select className="input" required value={examForm.classId} onChange={(e) => setExamForm((p) => ({ ...p, classId: e.target.value }))}>{classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select></div>
              <div className="field"><label className="field-label">Exam Type</label><select className="input" value={examForm.examType} onChange={(e) => setExamForm((p) => ({ ...p, examType: e.target.value }))}>{['Unit Test', 'Half-Yearly', 'Annual', 'Mid Term', 'Final Term', 'Quiz', 'Practical'].map((t) => <option key={t}>{t}</option>)}</select></div>
              <div className="field"><label className="field-label">Term</label><select className="input" value={examForm.term} onChange={(e) => setExamForm((p) => ({ ...p, term: e.target.value }))}>{['Term 1', 'Term 2', 'Term 3', 'Annual'].map((t) => <option key={t}>{t}</option>)}</select></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label className="field-label" style={{ marginBottom: 0 }}>Subject Schedule</label>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setExamForm((p) => ({ ...p, schedules: [...p.schedules, { subject: '', date: '', startTime: '09:00 AM', endTime: '12:00 PM', maxMarks: 100, passMarks: 33, room: '' }] }))}><FiPlus /> Paper</button>
            </div>
            {examForm.schedules.map((sc, idx) => (
              <div key={idx} className="form-grid" style={{ marginBottom: 6 }}>
                <input className="input" placeholder="Subject" value={sc.subject} onChange={(e) => setExamForm((p) => ({ ...p, schedules: p.schedules.map((r, i) => (i === idx ? { ...r, subject: e.target.value } : r)) }))} />
                <input type="date" className="input" value={sc.date} onChange={(e) => setExamForm((p) => ({ ...p, schedules: p.schedules.map((r, i) => (i === idx ? { ...r, date: e.target.value } : r)) }))} />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setExamModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Exam</button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}
