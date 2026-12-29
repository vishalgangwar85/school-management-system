import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiBookOpen, FiPlus, FiTrash2, FiExternalLink } from 'react-icons/fi';
import api from '../../utils/api';
import { CmsModal, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

export default function TeacherAssignments() {
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    classId: '',
    subject: '',
    dueDate: '',
    maxMarks: 20,
    attachmentUrl: '',
    description: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, assgRes] = await Promise.all([
        api.get('/teacher/dashboard'),
        api.get('/teacher/assignments'),
      ]);
      const assigned = dashRes.data?.data?.teacher?.assignedClasses || [];
      setClasses(assigned);
      setAssignments(assgRes.data?.data || []);
      if (assigned.length > 0) {
        setForm((prev) => (prev.classId ? prev : { ...prev, classId: assigned[0]._id }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/teacher/assignments', form);
      toast.success('Assignment published');
      setShowCreate(false);
      setForm((prev) => ({ ...prev, title: '', subject: '', dueDate: '', attachmentUrl: '', description: '' }));
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create assignment');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/teacher/assignments/${id}`);
      toast.success('Assignment deleted');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete assignment');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiBookOpen className="text-cyan" size={20} />
            <h1 className="page-title">Class Assignments</h1>
          </div>
          <p className="page-sub">Publish homework and coursework for your assigned classes.</p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowCreate(true)}
            disabled={classes.length === 0}
          >
            <FiPlus /> New Assignment
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
      ) : assignments.length === 0 ? (
        <div className="card empty">
          <div className="empty-title">No assignments published yet</div>
          <div className="empty-sub">Create your first assignment for students in your assigned classes.</div>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: '1rem' }}>
          {assignments.map((item) => (
            <div key={item._id} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <span className="badge badge-cyan">{item.subject}</span>
                  <h3 className="font-display font-semibold text-lg text-white" style={{ marginTop: '0.45rem' }}>
                    {item.title}
                  </h3>
                </div>
                <button
                  type="button"
                  className="btn-icon btn-icon-red"
                  onClick={() => handleDelete(item._id)}
                  title="Delete assignment"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
              <p className="text-sm text-slate-400" style={{ margin: '0.5rem 0 0.85rem' }}>
                {item.description || 'No additional instructions provided.'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }} className="text-xs text-slate-400">
                <span>Class: {item.class?.name || `${item.class?.grade}-${item.class?.section}`}</span>
                <span>Due: {formatDisplayDate(item.dueDate)} · Max Marks: {item.maxMarks}</span>
              </div>
              {item.attachmentUrl && (
                <a
                  href={item.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-ghost btn-sm"
                  style={{ marginTop: '0.75rem' }}
                >
                  <FiExternalLink /> View Resource
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CmsModal title="Create Assignment" onClose={() => setShowCreate(false)} size="modal-md">
          <form onSubmit={handleCreate}>
            <div className="field">
              <label className="field-label">Title *</label>
              <input className="input" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Assigned Class *</label>
                <select className="input" required value={form.classId} onChange={(e) => setForm((p) => ({ ...p, classId: e.target.value }))}>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.grade}-{c.section})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="field-label">Subject *</label>
                <input className="input" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">Due Date *</label>
                <input type="date" className="input" required value={form.dueDate} onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">Max Marks</label>
                <input type="number" min={1} className="input" value={form.maxMarks} onChange={(e) => setForm((p) => ({ ...p, maxMarks: e.target.value }))} />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Resource / Worksheet URL (Optional)</label>
              <input className="input" value={form.attachmentUrl} onChange={(e) => setForm((p) => ({ ...p, attachmentUrl: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="field">
              <label className="field-label">Instructions</label>
              <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Publishing...' : 'Publish Assignment'}
              </button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}
