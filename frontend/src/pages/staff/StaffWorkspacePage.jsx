import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiDownload, FiKey, FiLock, FiPlus } from 'react-icons/fi';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import InteractiveCalendar from '../../components/shared/InteractiveCalendar';
import { EmptyState, FormField, Modal, PageHeader, Skeleton, StatusBadge } from '../../components/shared/UI';

export default function StaffWorkspacePage({ mode = 'modules' }) {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState(null);
  const [notices, setNotices] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [syllabus, setSyllabus] = useState([]);
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [downloads, setDownloads] = useState([]);

  const [leaveModal, setLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Casual',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const dashRes = await api.get('/staff/dashboard');
      const staffProfile = dashRes.data?.data?.staff || null;
      setStaff(staffProfile);
      const allowed = new Set(staffProfile?.assignedModules || []);

      if (mode === 'notices') {
        const res = await api.get('/staff/notices');
        setNotices(res.data?.data || []);
      } else if (mode === 'calendar') {
        const [calRes, attRes, lvRes] = await Promise.all([
          api.get('/staff/calendar'),
          api.get('/staff/my-attendance'),
          api.get('/staff/leaves'),
        ]);
        setCalendar(calRes.data?.data || []);
        setAttendance(attRes.data?.data || []);
        setLeaves(lvRes.data?.data || []);
      } else if (mode === 'modules') {
        const tasks = [];
        if (allowed.has('syllabus')) tasks.push(api.get('/staff/syllabus').then((r) => setSyllabus(r.data?.data || [])));
        if (allowed.has('students')) tasks.push(api.get('/staff/students').then((r) => setStudents(r.data?.data || [])));
        if (allowed.has('fees')) tasks.push(api.get('/staff/fees').then((r) => setFees(r.data?.data || [])));
        if (allowed.has('downloads')) tasks.push(api.get('/staff/downloads').then((r) => setDownloads(r.data?.data || [])));
        await Promise.all(tasks);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load staff workspace');
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitLeave = async (e) => {
    e.preventDefault();
    if (!leaveForm.reason.trim()) {
      toast.error('Reason is required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/staff/leaves', leaveForm);
      toast.success('Leave application submitted');
      setLeaveModal(false);
      setLeaveForm({
        leaveType: 'Casual',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        reason: '',
      });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      if (data?.token) {
        localStorage.setItem('sms_token', data.token);
      }
      toast.success('Password updated');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton lines={5} />;

  if (mode === 'notices') {
    return (
      <div>
        <PageHeader title="Staff Notices" subtitle="Official school announcements and circulars" badge={{ text: 'NOTICES', color: 'cyan' }} />
        {notices.length === 0 ? (
          <EmptyState icon="🔔" title="No notices available" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {notices.map((n) => (
              <div key={n._id} className="card card-glow" style={{ padding: '1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>{n.title}</h3>
                  <span className="badge badge-cyan">{n.category}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.5rem' }}>{n.content}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
                  <span>Published: {new Date(n.publishDate).toLocaleDateString('en-IN')}</span>
                  {n.attachmentUrl && <a href={n.attachmentUrl} target="_blank" rel="noreferrer" style={{ color: '#00e5ff' }}>Download Attachment</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'calendar') {
    return (
      <div>
        <PageHeader
          title="Calendar, Attendance & Leaves"
          subtitle="School schedule, staff attendance record, and leave requests"
          badge={{ text: 'CALENDAR', color: 'purple' }}
          actions={
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setLeaveModal(true)}>
              <FiPlus size={14} /> Apply for Leave
            </button>
          }
        />

        <div style={{ marginBottom: '1.25rem' }}>
          <InteractiveCalendar entries={calendar} variant="dark" loading={loading} />
        </div>

        <div className="page-grid grid-2">
          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>My Attendance ({attendance.length})</h3>
            {attendance.length === 0 ? <p style={{ fontSize: '0.84rem', color: '#64748b' }}>No attendance marked yet.</p> : (
              <div className="table-wrap"><table className="table"><thead><tr><th>Date</th><th>Status</th><th>Remarks</th></tr></thead><tbody>
                {attendance.map((a) => <tr key={a._id}><td>{new Date(a.date).toLocaleDateString('en-IN')}</td><td><StatusBadge status={a.status} /></td><td>{a.remarks || '—'}</td></tr>)}
              </tbody></table></div>
            )}
          </div>
          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>My Leave Requests ({leaves.length})</h3>
            {leaves.length === 0 ? <p style={{ fontSize: '0.84rem', color: '#64748b' }}>No leave requests submitted.</p> : (
              <div className="table-wrap"><table className="table"><thead><tr><th>Type</th><th>Dates</th><th>Status</th></tr></thead><tbody>
                {leaves.map((l) => <tr key={l._id}><td className="capitalize">{l.leaveType}</td><td>{new Date(l.startDate).toLocaleDateString('en-IN')} → {new Date(l.endDate).toLocaleDateString('en-IN')}</td><td><StatusBadge status={l.status} /></td></tr>)}
              </tbody></table></div>
            )}
          </div>
        </div>

        <Modal isOpen={leaveModal} onClose={() => setLeaveModal(false)} title="Submit Leave Request">
          <form onSubmit={submitLeave}>
            <FormField label="Leave Type">
              <select className="input" value={leaveForm.leaveType} onChange={(e) => setLeaveForm((p) => ({ ...p, leaveType: e.target.value }))}>
                <option value="Casual">Casual Leave</option>
                <option value="Sick">Sick / Medical Leave</option>
                <option value="Academic">Academic / Official Duty</option>
                <option value="Personal">Personal Leave</option>
                <option value="Emergency">Emergency Leave</option>
                <option value="Other">Other</option>
              </select>
            </FormField>
            <div className="form-grid">
              <FormField label="Start Date" required><input type="date" className="input" value={leaveForm.startDate} onChange={(e) => setLeaveForm((p) => ({ ...p, startDate: e.target.value }))} required /></FormField>
              <FormField label="End Date" required><input type="date" className="input" value={leaveForm.endDate} onChange={(e) => setLeaveForm((p) => ({ ...p, endDate: e.target.value }))} required /></FormField>
            </div>
            <FormField label="Reason" required><textarea className="input" rows={3} value={leaveForm.reason} onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))} required /></FormField>
            <div className="flex gap-3" style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost flex-1" onClick={() => setLeaveModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary flex-1" disabled={saving}>{saving ? 'Submitting...' : 'Submit'}</button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === 'profile') {
    return (
      <div>
        <PageHeader title="Staff Profile & Security" subtitle="Account details and password settings" badge={{ text: 'PROFILE', color: 'green' }} />
        <div className="page-grid grid-2">
          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.85rem' }}>Employment Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem', color: '#cbd5e1' }}>
              <div><span style={{ color: '#64748b' }}>Name:</span> {user?.name}</div>
              <div><span style={{ color: '#64748b' }}>Email:</span> {user?.email}</div>
              <div><span style={{ color: '#64748b' }}>Login ID:</span> {user?.loginId || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Employee ID:</span> {staff?.employeeId || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Department:</span> {staff?.department || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Designation:</span> {staff?.designation || '—'}</div>
              <div><span style={{ color: '#64748b' }}>Qualification:</span> {staff?.qualification || '—'}</div>
            </div>
          </div>

          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <FiKey style={{ color: '#00e5ff' }} />
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>Change Password</h3>
            </div>
            <form onSubmit={handlePasswordChange}>
              <FormField label="Current Password" required><input type="password" className="input" value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} required /></FormField>
              <FormField label="New Password (min 8 chars)" required><input type="password" className="input" minLength={8} value={pwForm.newPassword} onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))} required /></FormField>
              <FormField label="Confirm New Password" required><input type="password" className="input" minLength={8} value={pwForm.confirmPassword} onChange={(e) => setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))} required /></FormField>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ width: '100%', marginTop: '0.5rem' }}>
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const allowed = new Set(staff?.assignedModules || []);

  return (
    <div>
      <PageHeader title="Assigned ERP Modules" subtitle="Role-gated operational views authorized by School Admin" badge={{ text: 'MODULES', color: 'cyan' }} />

      {allowed.size === 0 ? (
        <div className="card card-glow" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <FiLock size={28} style={{ color: '#64748b', margin: '0 auto 0.75rem' }} />
          <h3 style={{ color: '#f1f5f9', fontWeight: 600 }}>No Restricted Modules Assigned</h3>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '0.35rem' }}>
            Ask the School Administrator to assign modules (e.g. students, fees, syllabus, downloads) to your staff profile in Accounts Management if required for your role.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {allowed.has('students') && (
            <div className="card card-glow" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>Student Directory ({students.length})</h3>
              <div className="table-wrap"><table className="table"><thead><tr><th>Name</th><th>Roll No</th><th>Class</th><th>Parent Phone</th></tr></thead><tbody>
                {students.map((s) => <tr key={s._id}><td>{s.user?.name || '—'}</td><td>{s.rollNumber}</td><td>{s.grade}-{s.section}</td><td>{s.parentPhone || '—'}</td></tr>)}
              </tbody></table></div>
            </div>
          )}

          {allowed.has('fees') && (
            <div className="card card-glow" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>Fee Ledger ({fees.length})</h3>
              <div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Type</th><th>Amount</th><th>Receipt</th><th>Status</th></tr></thead><tbody>
                {fees.map((f) => <tr key={f._id}><td>{f.student?.user?.name || '—'}</td><td className="capitalize">{f.type}</td><td>₹{f.amount?.toLocaleString()}</td><td>{f.receiptNumber || '—'}</td><td><StatusBadge status={f.status} /></td></tr>)}
              </tbody></table></div>
            </div>
          )}

          {allowed.has('syllabus') && (
            <div className="card card-glow" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>Academic Syllabi ({syllabus.length})</h3>
              <div className="table-wrap"><table className="table"><thead><tr><th>Grade</th><th>Subject</th><th>Title</th><th>Completion</th></tr></thead><tbody>
                {syllabus.map((s) => {
                  const tCh = s.chapters?.length || 0;
                  const dCh = (s.chapters || []).filter((c) => c.status === 'completed').length;
                  return <tr key={s._id}><td>Grade {s.grade}</td><td>{s.subject}</td><td>{s.title}</td><td>{tCh ? Math.round((dCh / tCh) * 100) : 0}%</td></tr>;
                })}
              </tbody></table></div>
            </div>
          )}

          {allowed.has('downloads') && (
            <div className="card card-glow" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9', marginBottom: '0.75rem' }}>Downloads & Circulars ({downloads.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {downloads.map((d) => (
                  <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem', borderRadius: '0.5rem', background: 'rgba(255,255,255,0.02)' }}>
                    <span style={{ color: '#f1f5f9' }}>{d.title} ({d.category})</span>
                    <a href={d.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><FiDownload size={13} /> Open</a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
