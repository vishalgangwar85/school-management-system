import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBook, FiCalendar, FiDollarSign, FiFileText, FiLayers, FiPlus, FiRefreshCw, FiTrash2 } from 'react-icons/fi';
import api from '../../utils/api';
import InteractiveCalendarView from '../../components/shared/InteractiveCalendarView';
import { CmsModal, MediaUploadInput, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export default function AcademicErpPage() {
  const [tab, setTab] = useState('sessions'); // sessions | syllabus | exams | fees | leaves
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [syllabi, setSyllabi] = useState([]);
  const [exams, setExams] = useState([]);
  const [structures, setStructures] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [calendarEntries, setCalendarEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [promoteForm, setPromoteForm] = useState({ fromClassId: '', toClassId: '' });
  const [invoiceForm, setInvoiceForm] = useState({ structureId: '', grade: '', month: '', dueDate: '' });

  const [modal, setModal] = useState(null); // { kind: 'session'|'syllabus'|'exam'|'structure', data }

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, tRes, sRes, syRes, exRes, fsRes, lvRes, calRes] = await Promise.all([
        api.get('/admin/classes'),
        api.get('/admin/teachers', { params: { limit: 200 } }),
        api.get('/erp/sessions'),
        api.get('/erp/syllabus'),
        api.get('/erp/exams'),
        api.get('/erp/fee-structures'),
        api.get('/erp/leaves'),
        api.get('/admin/website/calendar'),
      ]);
      setClasses(cRes.data?.data || []);
      setTeachers(tRes.data?.data || []);
      setSessions(sRes.data?.data || []);
      setSyllabi(syRes.data?.data || []);
      setExams(exRes.data?.data || []);
      setStructures(fsRes.data?.data || []);
      setLeaves(lvRes.data?.data || []);
      setCalendarEntries(calRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load academic ERP data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handlePromote = async (e) => {
    e.preventDefault();
    if (!promoteForm.fromClassId || !promoteForm.toClassId) {
      toast.error('Select both source and target classes');
      return;
    }
    try {
      const { data } = await api.post('/erp/sessions/promote', promoteForm);
      toast.success(data.message || 'Students promoted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Promotion failed');
    }
  };

  const handleGenerateInvoices = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/erp/fees/generate', invoiceForm);
      toast.success(data.message || 'Fee invoices generated');
      setInvoiceForm({ structureId: '', grade: '', month: '', dueDate: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed');
    }
  };

  const handleLeaveAction = async (id, status) => {
    try {
      await api.patch(`/erp/leaves/${id}`, { status });
      toast.success(`Leave ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const openModal = (kind) => {
    if (kind === 'session') {
      setModal({ kind, data: { name: '', startDate: '', endDate: '', status: 'active', isCurrent: true, description: '' } });
    } else if (kind === 'syllabus') {
      setModal({ kind, data: { classId: classes[0]?._id || '', subject: '', teacherId: '', academicSession: '', title: '', description: '', documentUrl: '', documentName: '', units: [{ unitNumber: 1, title: '', topics: '', learningObjectives: '', status: 'not_started', completionPercent: 0 }] } });
    } else if (kind === 'exam') {
      setModal({ kind, data: { title: '', examType: 'Unit Test', term: 'Term 1', academicSession: '', startDate: '', endDate: '', description: '', resultsPublished: true, schedules: [{ class: classes[0]?._id || '', subject: '', examDate: '', startTime: '09:30 AM', endTime: '12:00 PM', maxMarks: 100, passingMarks: 33, room: '' }] } });
    } else {
      setModal({ kind, data: { name: '', grade: '10', academicYear: '', dueDate: '', components: [{ category: 'tuition', amount: 0, frequency: 'monthly' }] } });
    }
  };

  const handleModalSave = async (e) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const endpoints = {
        session: '/erp/sessions',
        syllabus: '/erp/syllabus',
        exam: '/erp/exams',
        structure: '/erp/fee-structures',
      };
      await api.post(endpoints[modal.kind], modal.data);
      toast.success('Saved successfully');
      setModal(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint) => {
    try {
      await api.delete(endpoint);
      toast.success('Removed');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiLayers className="text-cyan" size={20} />
            <h1 className="page-title">Academic ERP Operations</h1>
          </div>
          <p className="page-sub">Sessions, Class Promotion, Syllabus, Examinations, Fee Structures, Leaves & Calendar.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadAll}><FiRefreshCw /> Refresh</button>
        </div>
      </div>

      <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {[
            { id: 'sessions', label: 'Sessions & Promotion' },
            { id: 'syllabus', label: `Syllabus (${syllabi.length})` },
            { id: 'exams', label: `Examinations (${exams.length})` },
            { id: 'fees', label: `Fee Structures (${structures.length})` },
            { id: 'leaves', label: `Leaves & Calendar (${leaves.length})` },
          ].map((t) => (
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
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white">Academic Sessions</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('session')}><FiPlus /> New Session</button>
                </div>
                {sessions.length === 0 ? (
                  <div className="empty"><div className="empty-title">No sessions configured</div></div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {sessions.map((s) => (
                      <div key={s._id} style={{ padding: '0.8rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className="font-medium text-white">{s.name} {s.isCurrent && <span className="badge badge-cyan">Current</span>}</div>
                          <div className="text-xs text-slate-400">{formatDisplayDate(s.startDate)} → {formatDisplayDate(s.endDate)} · {s.status}</div>
                        </div>
                        <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete(`/erp/sessions/${s._id}`)}><FiTrash2 size={15} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handlePromote} className="card" style={{ padding: '1.25rem', height: 'fit-content' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Class Promotion Tool</h3>
                <p className="text-xs text-slate-400" style={{ marginBottom: '1rem' }}>Move enrolled students cleanly from a current class into the next academic class & grade.</p>
                <div className="field">
                  <label className="field-label">From Class</label>
                  <select className="input" value={promoteForm.fromClassId} onChange={(e) => setPromoteForm((p) => ({ ...p, fromClassId: e.target.value }))}>
                    <option value="">Select source class</option>
                    {classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Promote To Class</label>
                  <select className="input" value={promoteForm.toClassId} onChange={(e) => setPromoteForm((p) => ({ ...p, toClassId: e.target.value }))}>
                    <option value="">Select destination class</option>
                    {classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Promote Students</button>
              </form>
            </div>
          )}

          {tab === 'syllabus' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white"><FiBook style={{ verticalAlign: 'middle', marginRight: 6 }} /> Subject & Chapter Syllabus</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('syllabus')} disabled={classes.length === 0}><FiPlus /> Add Syllabus</button>
              </div>
              {syllabi.length === 0 ? (
                <div className="empty"><div className="empty-title">No syllabus entries yet</div></div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Title & Subject</th><th>Class</th><th>Teacher</th><th>Units</th><th>Actions</th></tr></thead>
                    <tbody>
                      {syllabi.map((sy) => (
                        <tr key={sy._id}>
                          <td><div className="font-medium text-white">{sy.title}</div><div className="text-xs text-cyan">{sy.subject}</div></td>
                          <td>{sy.class?.name || '—'}</td>
                          <td>{sy.teacher?.user?.name || 'Assigned Faculty'}</td>
                          <td>{sy.units?.length || 0} chapters</td>
                          <td><button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete(`/erp/syllabus/${sy._id}`)}><FiTrash2 size={15} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'exams' && (
            <div className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 className="font-display font-semibold text-lg text-white"><FiFileText style={{ verticalAlign: 'middle', marginRight: 6 }} /> Examinations & Schedules</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('exam')}><FiPlus /> Create Examination</button>
              </div>
              {exams.length === 0 ? (
                <div className="empty"><div className="empty-title">No examinations scheduled yet</div></div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Exam Title</th><th>Type & Term</th><th>Dates</th><th>Papers Scheduled</th><th>Actions</th></tr></thead>
                    <tbody>
                      {exams.map((ex) => (
                        <tr key={ex._id}>
                          <td className="font-medium text-white">{ex.title}</td>
                          <td><span className="badge badge-purple">{ex.examType} · {ex.term}</span></td>
                          <td className="text-xs">{formatDisplayDate(ex.startDate)}</td>
                          <td>{ex.schedules?.length || 0} papers</td>
                          <td><button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete(`/erp/exams/${ex._id}`)}><FiTrash2 size={15} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'fees' && (
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 className="font-display font-semibold text-lg text-white"><FiDollarSign style={{ verticalAlign: 'middle', marginRight: 6 }} /> Fee Structures</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('structure')}><FiPlus /> Add Structure</button>
                </div>
                {structures.length === 0 ? (
                  <div className="empty"><div className="empty-title">No fee structures created</div></div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {structures.map((st) => (
                      <div key={st._id} style={{ padding: '0.8rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className="font-medium text-white">{st.name} (Grade {st.grade})</div>
                          <div className="text-xs text-cyan">Total: ₹{(st.totalAmount || 0).toLocaleString()}</div>
                        </div>
                        <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDelete(`/erp/fee-structures/${st._id}`)}><FiTrash2 size={15} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form onSubmit={handleGenerateInvoices} className="card" style={{ padding: '1.25rem', height: 'fit-content' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Generate Grade Fee Invoices</h3>
                <div className="field">
                  <label className="field-label">Fee Structure *</label>
                  <select className="input" required value={invoiceForm.structureId} onChange={(e) => setInvoiceForm((p) => ({ ...p, structureId: e.target.value }))}>
                    <option value="">Select structure</option>
                    {structures.map((st) => <option key={st._id} value={st._id}>{st.name} — Grade {st.grade} (₹{st.totalAmount})</option>)}
                  </select>
                </div>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Month Label</label><input className="input" value={invoiceForm.month} onChange={(e) => setInvoiceForm((p) => ({ ...p, month: e.target.value }))} placeholder="April 2026" /></div>
                  <div className="field"><label className="field-label">Due Date *</label><input type="date" required className="input" value={invoiceForm.dueDate} onChange={(e) => setInvoiceForm((p) => ({ ...p, dueDate: e.target.value }))} /></div>
                </div>
                <button type="submit" className="btn btn-primary">Generate Invoices</button>
              </form>
            </div>
          )}

          {tab === 'leaves' && (
            <div className="grid-1" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.25rem' }}>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>Leave Requests Queue ({leaves.length})</h3>
                {leaves.length === 0 ? (
                  <div className="empty"><div className="empty-title">No leave requests submitted</div></div>
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Applicant</th><th>Role</th><th>Dates & Type</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
                      <tbody>
                        {leaves.map((lv) => (
                          <tr key={lv._id}>
                            <td><div className="font-medium text-white">{lv.applicant?.name}</div><div className="text-xs text-slate-400">{lv.applicant?.email}</div></td>
                            <td><span className="badge badge-purple uppercase">{lv.role}</span></td>
                            <td className="text-xs">{formatDisplayDate(lv.fromDate)} → {formatDisplayDate(lv.toDate)} ({lv.leaveType})</td>
                            <td className="text-xs text-slate-300" style={{ maxWidth: 260 }}>{lv.reason}</td>
                            <td><span className={`badge ${lv.status === 'approved' ? 'badge-green' : lv.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{lv.status}</span></td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.35rem' }}>
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleLeaveAction(lv._id, 'approved')}>Approve</button>
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleLeaveAction(lv._id, 'rejected')}>Reject</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>
                  <FiCalendar style={{ verticalAlign: 'middle', marginRight: 6 }} /> Interactive Academic Calendar Preview
                </h3>
                <InteractiveCalendarView entries={calendarEntries} dark />
              </div>
            </div>
          )}
        </>
      )}

      {modal && (
        <CmsModal title={`Create ${modal.kind}`} onClose={() => setModal(null)}>
          <form onSubmit={handleModalSave}>
            {modal.kind === 'session' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Session Name *</label><input className="input" required placeholder="2026-2027" value={modal.data.name} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, name: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">Status</label><select className="input" value={modal.data.status} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, status: e.target.value } }))}><option value="upcoming">Upcoming</option><option value="active">Active</option><option value="completed">Completed</option></select></div>
                  <div className="field"><label className="field-label">Start Date *</label><input type="date" className="input" required value={modal.data.startDate} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, startDate: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">End Date *</label><input type="date" className="input" required value={modal.data.endDate} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, endDate: e.target.value } }))} /></div>
                </div>
                <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }} className="text-sm text-slate-300">
                  <input type="checkbox" checked={Boolean(modal.data.isCurrent)} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, isCurrent: e.target.checked } }))} /> Mark as Current Active Session
                </label>
              </>
            )}

            {modal.kind === 'syllabus' && (
              <>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Class *</label>
                    <select className="input" required value={modal.data.classId} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, classId: e.target.value } }))}>
                      {classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Subject *</label><input className="input" required value={modal.data.subject} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, subject: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">Syllabus Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, title: e.target.value } }))} /></div>
                  <div className="field">
                    <label className="field-label">Subject Teacher</label>
                    <select className="input" value={modal.data.teacherId} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, teacherId: e.target.value } }))}>
                      <option value="">Optional</option>
                      {teachers.map((t) => <option key={t._id} value={t._id}>{t.user?.name} ({t.department})</option>)}
                    </select>
                  </div>
                </div>
                <MediaUploadInput label="Syllabus PDF / Resource (Optional)" value={modal.data.documentUrl} onChange={(u) => setModal((m) => ({ ...m, data: { ...m.data, documentUrl: u } }))} onUploaded={(up) => setModal((m) => ({ ...m, data: { ...m.data, documentName: up.originalName } }))} folder="syllabus" />
                <div className="field">
                  <label className="field-label">Unit 1 Title *</label>
                  <input className="input" required value={modal.data.units[0].title} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, units: [{ ...m.data.units[0], title: e.target.value }] } }))} placeholder="Chapter / Unit 1" />
                </div>
                <div className="field">
                  <label className="field-label">Learning Objectives & Topics</label>
                  <textarea className="input" rows={2} value={modal.data.units[0].learningObjectives} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, units: [{ ...m.data.units[0], learningObjectives: e.target.value }] } }))} />
                </div>
              </>
            )}

            {modal.kind === 'exam' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Exam Title *</label><input className="input" required value={modal.data.title} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, title: e.target.value } }))} /></div>
                  <div className="field">
                    <label className="field-label">Exam Type</label>
                    <select className="input" value={modal.data.examType} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, examType: e.target.value } }))}>
                      {['Unit Test', 'Half-Yearly', 'Mid Term', 'Final Term', 'Annual', 'Practical', 'Quiz'].map((et) => <option key={et} value={et}>{et}</option>)}
                    </select>
                  </div>
                  <div className="field"><label className="field-label">Start Date *</label><input type="date" className="input" required value={modal.data.startDate} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, startDate: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">Term</label><select className="input" value={modal.data.term} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, term: e.target.value } }))}>{['Term 1', 'Term 2', 'Term 3', 'Annual'].map((tm) => <option key={tm} value={tm}>{tm}</option>)}</select></div>
                </div>
                {classes.length > 0 && (
                  <div className="form-grid">
                    <div className="field">
                      <label className="field-label">Scheduled Class</label>
                      <select className="input" value={modal.data.schedules[0].class} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, schedules: [{ ...m.data.schedules[0], class: e.target.value }] } }))}>
                        {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div className="field"><label className="field-label">Paper Subject *</label><input className="input" required value={modal.data.schedules[0].subject} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, schedules: [{ ...m.data.schedules[0], subject: e.target.value }] } }))} /></div>
                    <div className="field"><label className="field-label">Paper Date *</label><input type="date" className="input" required value={modal.data.schedules[0].examDate} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, schedules: [{ ...m.data.schedules[0], examDate: e.target.value }] } }))} /></div>
                    <div className="field"><label className="field-label">Max Marks</label><input type="number" className="input" value={modal.data.schedules[0].maxMarks} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, schedules: [{ ...m.data.schedules[0], maxMarks: Number(e.target.value) }] } }))} /></div>
                  </div>
                )}
              </>
            )}

            {modal.kind === 'structure' && (
              <>
                <div className="form-grid">
                  <div className="field"><label className="field-label">Structure Name *</label><input className="input" required placeholder="Grade 10 Monthly Tuition" value={modal.data.name} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, name: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">Grade *</label><input className="input" required value={modal.data.grade} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, grade: e.target.value } }))} /></div>
                  <div className="field"><label className="field-label">Fee Category</label><select className="input" value={modal.data.components[0].category} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, components: [{ ...m.data.components[0], category: e.target.value }] } }))}>{['tuition', 'transport', 'library', 'sports', 'exam', 'other'].map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div className="field"><label className="field-label">Amount (₹) *</label><input type="number" min={0} className="input" required value={modal.data.components[0].amount} onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, components: [{ ...m.data.components[0], amount: Number(e.target.value) }] } }))} /></div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}
