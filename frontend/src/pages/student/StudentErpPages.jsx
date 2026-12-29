import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBook, FiCalendar, FiExternalLink, FiFileText, FiPrinter, FiSend } from 'react-icons/fi';
import api from '../../utils/api';
import InteractiveCalendarView from '../../components/shared/InteractiveCalendarView';
import { CmsModal, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export function StudentSyllabus() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/syllabus').then((r) => setItems(r.data?.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiBook className="text-cyan" size={20} /><h1 className="page-title">Subject-wise Syllabus & Study Materials</h1></div>
          <p className="page-sub">Chapter progress and downloadable subject materials for your class.</p>
        </div>
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : items.length === 0 ? (
        <div className="card empty"><div className="empty-title">No syllabus published for your class yet</div></div>
      ) : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          {items.map((sy) => (
            <div key={sy._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div>
                  <span className="badge badge-cyan">{sy.subject}</span>
                  <h3 className="font-display font-semibold text-lg text-white" style={{ marginTop: '0.4rem' }}>{sy.title}</h3>
                  {sy.teacher?.user?.name && <div className="text-xs text-slate-400">Faculty: {sy.teacher.user.name}</div>}
                </div>
                {sy.documentUrl && (
                  <a href={sy.documentUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                    <FiExternalLink /> {sy.documentName || 'Download Material'}
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(sy.units || []).map((u) => (
                  <div key={u._id} style={{ padding: '0.7rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                    <div>
                      <div className="text-sm font-medium text-white">Unit {u.unitNumber}: {u.title}</div>
                      {u.learningObjectives && <div className="text-xs text-slate-400">{u.learningObjectives}</div>}
                    </div>
                    <span className={`badge ${u.status === 'completed' ? 'badge-green' : u.status === 'in_progress' ? 'badge-cyan' : 'badge-amber'}`}>
                      {u.status.replace('_', ' ')} ({u.completionPercent || 0}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudentExams() {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    api.get('/student/exams').then((r) => setPayload(r.data?.data || null)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const exams = payload?.exams || [];
  const marks = payload?.marks || [];
  const summary = payload?.reportSummary || { overallPercentage: 0, totalObtained: 0, totalMax: 0 };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiFileText className="text-cyan" size={20} /><h1 className="page-title">Examinations & Report Card</h1></div>
          <p className="page-sub">Upcoming exam schedules, term results, and printable report card summary.</p>
        </div>
        {marks.length > 0 && (
          <div className="page-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowReport(true)}>
              <FiPrinter /> View Printable Report Card
            </button>
          </div>
        )}
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Exam Schedules ({exams.length})</h3>
            {exams.length === 0 ? <p className="text-sm text-slate-400">No upcoming examination schedules published.</p> : (
              exams.map((ex) => (
                <div key={ex._id} style={{ padding: '0.85rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong className="text-white">{ex.title} ({ex.examType})</strong>
                    <span className="badge badge-purple">{ex.term}</span>
                  </div>
                  {(ex.schedules || []).length === 0 ? <p className="text-xs text-slate-400">Starts {formatDisplayDate(ex.startDate)}</p> : (
                    <div className="table-wrap">
                      <table className="table">
                        <thead><tr><th>Subject</th><th>Date</th><th>Time</th><th>Max Marks</th><th>Room</th></tr></thead>
                        <tbody>
                          {ex.schedules.map((s) => (
                            <tr key={s._id}>
                              <td className="font-medium text-white">{s.subject}</td>
                              <td>{formatDisplayDate(s.examDate)}</td>
                              <td>{s.startTime}</td>
                              <td>{s.maxMarks}</td>
                              <td>{s.room || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <h3 className="font-display font-semibold text-lg text-white">Published Marks & Results ({marks.length})</h3>
              <span className="badge badge-cyan">Overall: {summary.overallPercentage}%</span>
            </div>
            {marks.length === 0 ? <p className="text-sm text-slate-400">No marks uploaded yet.</p> : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Subject</th><th>Exam</th><th>Term</th><th>Marks</th><th>Grade</th></tr></thead>
                  <tbody>
                    {marks.map((m) => (
                      <tr key={m._id}>
                        <td className="font-medium text-white">{m.subject}</td>
                        <td>{m.examType}</td>
                        <td>{m.term}</td>
                        <td className="font-mono text-cyan">{m.obtainedMarks} / {m.maxMarks}</td>
                        <td><span className="badge badge-green">{m.grade}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {showReport && (
        <CmsModal title="Official Student Report Card Summary" onClose={() => setShowReport(false)}>
          <div>
            <div style={{ marginBottom: '1rem' }} className="text-sm text-slate-300">
              <div><strong>Student:</strong> {payload?.student?.user?.name} ({payload?.student?.rollNumber})</div>
              <div><strong>Class:</strong> {payload?.student?.class?.name || `${payload?.student?.grade}-${payload?.student?.section}`}</div>
              <div><strong>Total:</strong> {summary.totalObtained} / {summary.totalMax} ({summary.overallPercentage}%)</div>
            </div>
            <div className="table-wrap" style={{ marginBottom: '1rem' }}>
              <table className="table">
                <thead><tr><th>Subject</th><th>Exam</th><th>Obtained</th><th>Max</th><th>Grade</th></tr></thead>
                <tbody>
                  {marks.map((m) => (
                    <tr key={m._id}><td>{m.subject}</td><td>{m.examType}</td><td>{m.obtainedMarks}</td><td>{m.maxMarks}</td><td>{m.grade}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn-primary btn-full" onClick={() => window.print()}>
              <FiPrinter /> Print / Save as PDF
            </button>
          </div>
        </CmsModal>
      )}
    </div>
  );
}

export function StudentCalendar() {
  const [entries, setEntries] = useState([]);
  useEffect(() => { api.get('/student/calendar').then((r) => setEntries(r.data?.data || [])).catch(() => {}); }, []);
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiCalendar className="text-cyan" size={20} /><h1 className="page-title">School Academic Calendar</h1></div>
          <p className="page-sub">Monthly & weekly view of holidays, exams, PTMs, and campus activities.</p>
        </div>
      </div>
      <InteractiveCalendarView entries={entries} dark />
    </div>
  );
}

export function StudentLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ leaveType: 'Sick', fromDate: '', toDate: '', reason: '' });

  const load = useCallback(() => {
    api.get('/student/leaves').then((r) => setLeaves(r.data?.data || [])).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/student/leaves', form);
      toast.success('Leave application sent to your class teacher & admin');
      setForm({ leaveType: 'Sick', fromDate: '', toDate: '', reason: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
  };

  return (
    <div>
      <div className="page-header"><div className="page-title-row"><FiSend className="text-cyan" size={20} /><h1 className="page-title">Leave Applications</h1></div></div>
      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <form onSubmit={submit} className="card" style={{ padding: '1.25rem' }}>
          <div className="field"><label className="field-label">Leave Type</label><select className="input" value={form.leaveType} onChange={(e) => setForm((p) => ({ ...p, leaveType: e.target.value }))}>{['Sick', 'Medical', 'Family', 'Casual', 'Other'].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="form-grid">
            <div className="field"><label className="field-label">From Date *</label><input type="date" className="input" required value={form.fromDate} onChange={(e) => setForm((p) => ({ ...p, fromDate: e.target.value }))} /></div>
            <div className="field"><label className="field-label">To Date *</label><input type="date" className="input" required value={form.toDate} onChange={(e) => setForm((p) => ({ ...p, toDate: e.target.value }))} /></div>
          </div>
          <div className="field"><label className="field-label">Reason *</label><textarea className="input" rows={3} required value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} /></div>
          <button type="submit" className="btn btn-primary">Submit Leave Request</button>
        </form>
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>My Leave History</h3>
          {leaves.length === 0 ? <p className="text-sm text-slate-400">No leave requests submitted.</p> : leaves.map((l) => (
            <div key={l._id} style={{ padding: '0.65rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
              <div><div className="text-sm text-white">{l.leaveType}: {formatDisplayDate(l.fromDate)} → {formatDisplayDate(l.toDate)}</div><div className="text-xs text-slate-400">{l.reason}</div></div>
              <span className={`badge ${l.status === 'approved' ? 'badge-green' : l.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{l.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
