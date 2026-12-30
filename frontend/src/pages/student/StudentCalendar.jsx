import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiCalendar, FiPlus } from 'react-icons/fi';
import api from '../../utils/api';
import InteractiveCalendar from '../../components/shared/InteractiveCalendar';
import { FormField, Modal, PageHeader, Skeleton, StatusBadge } from '../../components/shared/UI';

const TABS = [
  { id: 'calendar', label: 'Academic Calendar' },
  { id: 'leaves', label: 'My Leave Requests' },
];

export default function StudentCalendar() {
  const [tab, setTab] = useState('calendar');
  const [loading, setLoading] = useState(true);
  const [calendar, setCalendar] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    leaveType: 'Sick',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [calRes, lvRes] = await Promise.all([
        api.get('/student/calendar'),
        api.get('/student/leaves'),
      ]);
      setCalendar(calRes.data?.data || []);
      setLeaves(lvRes.data?.data || []);
    } catch {
      toast.error('Failed to load calendar & leaves');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const submitLeave = async (e) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      toast.error('Please enter a reason for leave');
      return;
    }
    setSaving(true);
    try {
      await api.post('/student/leaves', form);
      toast.success('Leave application submitted');
      setModal(false);
      setForm({
        leaveType: 'Sick',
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

  return (
    <div>
      <PageHeader
        title="School Calendar & Leave Requests"
        subtitle="Exam dates, holidays, school events, and student leave applications"
        badge={{ text: 'CALENDAR', color: 'purple' }}
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal(true)}>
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
        <div className="card card-glow" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <FiCalendar style={{ color: '#00e5ff' }} />
            <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, color: '#f1f5f9' }}>
              Submitted Leave Applications ({leaves.length})
            </h3>
          </div>
          {leaves.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>You have not submitted any leave applications yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Type</th><th>From → To</th><th>Reason</th><th>Status</th><th>Remarks</th></tr></thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l._id}>
                      <td className="capitalize">{l.leaveType}</td>
                      <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {new Date(l.startDate).toLocaleDateString('en-IN')} → {new Date(l.endDate).toLocaleDateString('en-IN')}
                      </td>
                      <td style={{ color: '#cbd5e1', fontSize: '0.82rem' }}>{l.reason}</td>
                      <td><StatusBadge status={l.status} /></td>
                      <td style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{l.reviewNotes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Apply for Student Leave">
        <form onSubmit={submitLeave}>
          <FormField label="Leave Type">
            <select className="input" value={form.leaveType} onChange={(e) => setForm((p) => ({ ...p, leaveType: e.target.value }))}>
              <option value="Sick">Sick / Medical Leave</option>
              <option value="Personal">Family / Personal</option>
              <option value="Casual">Casual Leave</option>
              <option value="Academic">Sports / Academic Representation</option>
              <option value="Emergency">Emergency Leave</option>
              <option value="Other">Other</option>
            </select>
          </FormField>
          <div className="form-grid">
            <FormField label="Start Date" required><input type="date" className="input" value={form.startDate} onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} required /></FormField>
            <FormField label="End Date" required><input type="date" className="input" value={form.endDate} onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} required /></FormField>
          </div>
          <FormField label="Reason" required><textarea className="input" rows={3} value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} required /></FormField>
          <div className="flex gap-3" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary flex-1" disabled={saving}>{saving ? 'Submitting...' : 'Submit'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
