import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBook, FiCalendar, FiClock, FiExternalLink, FiFileText, FiSend } from 'react-icons/fi';
import api from '../../utils/api';
import InteractiveCalendarView from '../../components/shared/InteractiveCalendarView';
import { formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export function TeacherSyllabus() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teacher/syllabus');
      setItems(data?.data || []);
    } catch {
      toast.error('Failed to load syllabus');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateUnit = async (syllabusId, unitId, status) => {
    try {
      await api.patch(`/teacher/syllabus/${syllabusId}/progress`, {
        unitId,
        status,
        completionPercent: status === 'completed' ? 100 : status === 'in_progress' ? 50 : 0,
      });
      toast.success('Syllabus progress updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiBook className="text-cyan" size={20} /><h1 className="page-title">Syllabus & Completion</h1></div>
          <p className="page-sub">Track unit-wise curriculum progress for your assigned classes.</p>
        </div>
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : items.length === 0 ? (
        <div className="card empty"><div className="empty-title">No syllabi assigned yet</div></div>
      ) : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          {items.map((sy) => (
            <div key={sy._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div>
                  <span className="badge badge-cyan">{sy.subject}</span>{' '}
                  <span className="badge badge-purple">{sy.class?.name}</span>
                  <h3 className="font-display font-semibold text-lg text-white" style={{ marginTop: '0.4rem' }}>{sy.title}</h3>
                </div>
                {sy.documentUrl && (
                  <a href={sy.documentUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                    <FiExternalLink /> {sy.documentName || 'Syllabus PDF'}
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(sy.units || []).map((u) => (
                  <div key={u._id} style={{ padding: '0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <div className="font-medium text-white">Unit {u.unitNumber}: {u.title}</div>
                      {u.learningObjectives && <div className="text-xs text-slate-400">{u.learningObjectives}</div>}
                    </div>
                    <select className="input" style={{ width: 150 }} value={u.status} onChange={(e) => updateUnit(sy._id, u._id, e.target.value)}>
                      <option value="not_started">Not Started</option>
                      <option value="in_progress">In Progress (50%)</option>
                      <option value="completed">Completed (100%)</option>
                    </select>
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

export function TeacherExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/exams').then((r) => setExams(r.data?.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiFileText className="text-cyan" size={20} /><h1 className="page-title">Examination Schedules</h1></div>
          <p className="page-sub">Upcoming examinations and class paper timetables.</p>
        </div>
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : exams.length === 0 ? (
        <div className="card empty"><div className="empty-title">No examinations published yet</div></div>
      ) : (
        <div className="grid-1" style={{ gap: '1rem' }}>
          {exams.map((ex) => (
            <div key={ex._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div>
                  <span className="badge badge-purple">{ex.examType} · {ex.term}</span>
                  <h3 className="font-display font-semibold text-lg text-white" style={{ marginTop: '0.35rem' }}>{ex.title}</h3>
                </div>
                <span className="text-xs text-slate-400">Starts {formatDisplayDate(ex.startDate)}</span>
              </div>
              {(ex.schedules || []).length > 0 && (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Class</th><th>Subject</th><th>Date</th><th>Time</th><th>Max Marks</th></tr></thead>
                    <tbody>
                      {ex.schedules.map((s) => (
                        <tr key={s._id}>
                          <td>{s.class?.name || '—'}</td>
                          <td className="font-medium text-white">{s.subject}</td>
                          <td>{formatDisplayDate(s.examDate)}</td>
                          <td>{s.startTime} {s.endTime ? `– ${s.endTime}` : ''}</td>
                          <td>{s.maxMarks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TeacherTimetable() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/teacher/timetable').then((r) => setEntries(r.data?.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiClock className="text-cyan" size={20} /><h1 className="page-title">Assigned Class Timetables</h1></div>
          <p className="page-sub">Daily period schedules for your assigned classes.</p>
        </div>
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : entries.length === 0 ? (
        <div className="card empty"><div className="empty-title">No timetables configured for your classes yet</div></div>
      ) : (
        <div className="grid-1" style={{ gap: '1rem' }}>
          {entries.map((t) => (
            <div key={t._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h3 className="font-display font-semibold text-lg text-white">{t.dayOfWeek}</h3>
                <span className="badge badge-cyan">{t.class?.name}</span>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Period</th><th>Time</th><th>Subject</th><th>Teacher</th><th>Room</th></tr></thead>
                  <tbody>
                    {(t.periods || []).map((p, idx) => (
                      <tr key={idx}>
                        <td className="font-mono text-cyan">#{p.periodNumber}</td>
                        <td>{p.time}</td>
                        <td className="font-medium text-white">{p.subject}</td>
                        <td>{p.teacherName || '—'}</td>
                        <td>{p.room || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TeacherCalendar() {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    api.get('/teacher/calendar').then((r) => setEntries(r.data?.data || [])).catch(() => {});
  }, []);
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiCalendar className="text-cyan" size={20} /><h1 className="page-title">Academic Calendar</h1></div>
          <p className="page-sub">School holidays, examinations, PTMs, and events.</p>
        </div>
      </div>
      <InteractiveCalendarView entries={entries} dark />
    </div>
  );
}

export function TeacherLeaves() {
  const [data, setData] = useState({ myLeaves: [], studentLeaves: [] });
  const [form, setForm] = useState({ leaveType: 'Casual', fromDate: '', toDate: '', reason: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get('/teacher/leaves').then((r) => setData(r.data?.data || { myLeaves: [], studentLeaves: [] })).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const submitLeave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/teacher/leaves', form);
      toast.success('Leave application submitted');
      setForm({ leaveType: 'Casual', fromDate: '', toDate: '', reason: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSaving(false);
    }
  };

  const reviewStudent = async (id, status) => {
    try {
      await api.patch(`/teacher/leaves/${id}`, { status });
      toast.success(`Student leave ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiSend className="text-cyan" size={20} /><h1 className="page-title">Leave Management</h1></div>
          <p className="page-sub">Submit personal leave requests and review leave requests from your assigned students.</p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <form onSubmit={submitLeave} className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Apply for Leave</h3>
          <div className="field">
            <label className="field-label">Leave Type</label>
            <select className="input" value={form.leaveType} onChange={(e) => setForm((p) => ({ ...p, leaveType: e.target.value }))}>
              {['Casual', 'Sick', 'Medical', 'Family', 'Academic', 'Other'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-grid">
            <div className="field"><label className="field-label">From Date *</label><input type="date" className="input" required value={form.fromDate} onChange={(e) => setForm((p) => ({ ...p, fromDate: e.target.value }))} /></div>
            <div className="field"><label className="field-label">To Date *</label><input type="date" className="input" required value={form.toDate} onChange={(e) => setForm((p) => ({ ...p, toDate: e.target.value }))} /></div>
          </div>
          <div className="field"><label className="field-label">Reason *</label><textarea className="input" rows={3} required value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} /></div>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Submitting...' : 'Submit Leave'}</button>
        </form>

        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>My Leave History ({data.myLeaves.length})</h3>
          {data.myLeaves.length === 0 ? <p className="text-sm text-slate-400">No leave requests submitted.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data.myLeaves.map((l) => (
                <div key={l._id} style={{ padding: '0.7rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between' }}>
                  <div><div className="text-sm text-white">{l.leaveType}: {formatDisplayDate(l.fromDate)} → {formatDisplayDate(l.toDate)}</div><div className="text-xs text-slate-400">{l.reason}</div></div>
                  <span className={`badge ${l.status === 'approved' ? 'badge-green' : l.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{l.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: '1.25rem', marginTop: '1.25rem' }}>
        <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Assigned Class Student Leave Requests ({data.studentLeaves.length})</h3>
        {data.studentLeaves.length === 0 ? <p className="text-sm text-slate-400">No student leave requests.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Class</th><th>Dates</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {data.studentLeaves.map((lv) => (
                  <tr key={lv._id}>
                    <td className="font-medium text-white">{lv.applicant?.name}</td>
                    <td>{lv.class?.name || '—'}</td>
                    <td className="text-xs">{formatDisplayDate(lv.fromDate)} → {formatDisplayDate(lv.toDate)}</td>
                    <td className="text-xs">{lv.reason}</td>
                    <td><span className={`badge ${lv.status === 'approved' ? 'badge-green' : lv.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>{lv.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => reviewStudent(lv._id, 'approved')}>Approve</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => reviewStudent(lv._id, 'rejected')}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
