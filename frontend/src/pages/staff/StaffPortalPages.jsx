import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBell, FiCalendar, FiHome, FiLock, FiSave, FiSend, FiUser } from 'react-icons/fi';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import InteractiveCalendarView from '../../components/shared/InteractiveCalendarView';
import { formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export function StaffDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/staff/dashboard').then((r) => setData(r.data?.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row"><FiHome className="text-cyan" size={20} /><h1 className="page-title">Faculty & Staff Dashboard</h1></div>
          <p className="page-sub">Administrative overview, notices, attendance & upcoming calendar.</p>
        </div>
      </div>

      {loading ? <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div> : (
        <div className="grid-1" style={{ gap: '1.25rem' }}>
          <div className="page-grid grid-4">
            {[
              { l: 'Employee ID', v: data?.staff?.employeeId || '—', c: 'cyan' },
              { l: 'Department', v: data?.staff?.department || '—', c: 'purple' },
              { l: 'Recent Notices', v: data?.stats?.noticesCount || 0, c: 'green' },
              { l: 'Pending Leaves', v: data?.stats?.pendingLeaves || 0, c: 'amber' },
            ].map((s) => (
              <div key={s.l} className={`stat-card stat-card-${s.c}`}>
                <p className="text-xs text-slate-400 uppercase font-mono">{s.l}</p>
                <p className="font-display text-xl font-bold text-white" style={{ marginTop: '0.25rem' }}>{s.v}</p>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Latest Notices</h3>
            {(data?.notices || []).length === 0 ? <p className="text-sm text-slate-400">No active notices.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {data.notices.map((n) => (
                  <div key={n._id} style={{ padding: '0.75rem', borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong className="text-white">{n.title}</strong>
                      <span className="text-xs text-slate-400">{formatDisplayDate(n.publishDate)}</span>
                    </div>
                    <p className="text-xs text-slate-400" style={{ marginTop: '0.25rem' }}>{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function StaffNotices() {
  const [notices, setNotices] = useState([]);
  useEffect(() => { api.get('/staff/notices').then((r) => setNotices(r.data?.data || [])).catch(() => {}); }, []);
  return (
    <div>
      <div className="page-header"><div className="page-title-row"><FiBell className="text-cyan" size={20} /><h1 className="page-title">School & Staff Notices</h1></div></div>
      <div className="grid-1" style={{ gap: '0.85rem' }}>
        {notices.length === 0 ? <div className="card empty"><div className="empty-title">No notices available</div></div> : notices.map((n) => (
          <div key={n._id} className="card" style={{ padding: '1.25rem' }}>
            <span className="badge badge-cyan">{n.category}</span>
            <h3 className="font-display font-semibold text-lg text-white" style={{ marginTop: '0.4rem' }}>{n.title}</h3>
            <p className="text-sm text-slate-300" style={{ marginTop: '0.35rem' }}>{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StaffCalendar() {
  const [entries, setEntries] = useState([]);
  useEffect(() => { api.get('/staff/calendar').then((r) => setEntries(r.data?.data || [])).catch(() => {}); }, []);
  return (
    <div>
      <div className="page-header"><div className="page-title-row"><FiCalendar className="text-cyan" size={20} /><h1 className="page-title">Academic Calendar</h1></div></div>
      <InteractiveCalendarView entries={entries} dark />
    </div>
  );
}

export function StaffLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({ leaveType: 'Casual', fromDate: '', toDate: '', reason: '' });

  const load = useCallback(() => {
    api.get('/staff/leaves').then((r) => setLeaves(r.data?.data || [])).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/staff/leaves', form);
      toast.success('Leave application submitted');
      setForm({ leaveType: 'Casual', fromDate: '', toDate: '', reason: '' });
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
  };

  return (
    <div>
      <div className="page-header"><div className="page-title-row"><FiSend className="text-cyan" size={20} /><h1 className="page-title">Staff Leave Requests</h1></div></div>
      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <form onSubmit={submit} className="card" style={{ padding: '1.25rem' }}>
          <div className="field"><label className="field-label">Type</label><select className="input" value={form.leaveType} onChange={(e) => setForm((p) => ({ ...p, leaveType: e.target.value }))}>{['Casual', 'Sick', 'Medical', 'Family', 'Other'].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="form-grid">
            <div className="field"><label className="field-label">From *</label><input type="date" className="input" required value={form.fromDate} onChange={(e) => setForm((p) => ({ ...p, fromDate: e.target.value }))} /></div>
            <div className="field"><label className="field-label">To *</label><input type="date" className="input" required value={form.toDate} onChange={(e) => setForm((p) => ({ ...p, toDate: e.target.value }))} /></div>
          </div>
          <div className="field"><label className="field-label">Reason *</label><textarea className="input" rows={3} required value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} /></div>
          <button type="submit" className="btn btn-primary">Submit Request</button>
        </form>
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>Submitted Requests</h3>
          {leaves.length === 0 ? <p className="text-sm text-slate-400">No leave requests yet.</p> : leaves.map((l) => (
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

export function StaffProfile() {
  const { user, profile, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  const saveName = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/auth/profile', { name });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  };

  const savePass = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      toast.success('Password updated');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  return (
    <div>
      <div className="page-header"><div className="page-title-row"><FiUser className="text-cyan" size={20} /><h1 className="page-title">Staff Profile</h1></div></div>
      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <form onSubmit={saveName} className="card" style={{ padding: '1.25rem' }}>
          <div className="field"><label className="field-label">Full Name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="field"><label className="field-label">Email</label><input className="input" value={user?.email || ''} disabled /></div>
          <div className="form-grid">
            <div className="field"><label className="field-label">Employee ID</label><input className="input" value={profile?.employeeId || '—'} disabled /></div>
            <div className="field"><label className="field-label">Designation</label><input className="input" value={profile?.designation || '—'} disabled /></div>
          </div>
          <button type="submit" className="btn btn-primary"><FiSave /> Save Profile</button>
        </form>
        <form onSubmit={savePass} className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}><FiLock style={{ verticalAlign: 'middle', marginRight: 6 }} /> Change Password</h3>
          <div className="field"><label className="field-label">Current Password</label><input type="password" className="input" required value={passwords.currentPassword} onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))} /></div>
          <div className="field"><label className="field-label">New Password (min 8 chars)</label><input type="password" minLength={8} className="input" required value={passwords.newPassword} onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))} /></div>
          <button type="submit" className="btn btn-primary">Update Password</button>
        </form>
      </div>
    </div>
  );
}
