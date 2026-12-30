import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCalendar, FiCheckCircle, FiPlus } from 'react-icons/fi';
import api from '../../utils/api';
import InteractiveCalendar from '../../components/shared/InteractiveCalendar';
import { FormField, Modal, PageHeader, Skeleton, StatusBadge } from '../../components/shared/UI';

const TABS = [
  { id: 'calendar', label: 'Academic Calendar' },
  { id: 'attendance', label: 'My Attendance & Leaves' },
];

export default function TeacherCalendar() {
  const [tab, setTab] = useState('calendar');
  const [loading, setLoading] = useState(true);
  const [calendar, setCalendar] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [leaveModal, setLeaveModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    leaveType: 'Casual',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [calRes, attRes, lvRes] = await Promise.all([
        api.get('/teacher/calendar'),
        api.get('/teacher/my-attendance'),
        api.get('/teacher/leaves'),
      ]);
      setCalendar(calRes.data?.data || []);
      setAttendance(attRes.data?.data || []);
      setLeaves(lvRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load calendar & attendance');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitLeave = async (e) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      toast.error('Please enter leave reason');
      return;
    }
    setSaving(true);
    try {
      await api.post('/teacher/leaves', form);
      toast.success('Leave application submitted');
      setLeaveModal(false);
      setForm({
        leaveType: 'Casual',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        reason: '',
      });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Calendar & Leave Management"
        subtitle="School academic calendar, personal attendance log, and leave applications"
        badge={{ text: 'SCHEDULE', color: 'purple' }}
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setLeaveModal(true)}>
            <FiPlus size={14} /> Apply for Leave
          </button>
        }
      />

      <div className="tabs" style={{ marginBottom: '1.25rem' }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton lines={5} />
      ) : tab === 'calendar' ? (
        <InteractiveCalendar entries={calendar} variant="dark" loading={loading} />
      ) : (
        <div className="page-grid grid-2">
          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <FiCheckCircle style={{ color: '#34d399' }} />
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
                My Attendance ({attendance.length})
              </h3>
            </div>
            {attendance.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No staff attendance records marked yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
                  <tbody>
                    {attendance.map((a) => (
                      <tr key={a._id}>
                        <td>{new Date(a.date).toLocaleDateString('en-IN')}</td>
                        <td><StatusBadge status={a.status} /></td>
                        <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{a.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card card-glow" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <FiCalendar style={{ color: '#00e5ff' }} />
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
                Leave Applications ({leaves.length})
              </h3>
            </div>
            {leaves.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#64748b' }}>No leave requests submitted.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th></tr></thead>
                  <tbody>
                    {leaves.map((l) => (
                      <tr key={l._id}>
                        <td className="capitalize">{l.leaveType}</td>
                        <td style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                          {new Date(l.startDate).toLocaleDateString('en-IN')} → {new Date(l.endDate).toLocaleDateString('en-IN')}
                        </td>
                        <td style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{l.reason}</td>
                        <td><StatusBadge status={l.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <Modal isOpen={leaveModal} onClose={() => setLeaveModal(false)} title="Apply for Leave">
        <form onSubmit={submitLeave}>
          <FormField label="Leave Type">
            <select className="input" value={form.leaveType} onChange={(e) => setForm((p) => ({ ...p, leaveType: e.target.value }))}>
              <option value="Casual">Casual Leave</option>
              <option value="Sick">Sick / Medical Leave</option>
              <option value="Academic">Academic / Official Duty</option>
              <option value="Personal">Personal Leave</option>
              <option value="Emergency">Emergency Leave</option>
              <option value="Other">Other</option>
            </select>
          </FormField>
          <div className="form-grid">
            <FormField label="Start Date" required>
              <input type="date" className="input" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} required />
            </FormField>
            <FormField label="End Date" required>
              <input type="date" className="input" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} required />
            </FormField>
          </div>
          <FormField label="Reason" required>
            <textarea className="input" rows={3} value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} placeholder="Enter concise reason..." required />
          </FormField>
          <div className="flex gap-3" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setLeaveModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary flex-1" disabled={saving}>{saving ? 'Submitting...' : 'Submit Application'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
