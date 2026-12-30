import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiCheckCircle, FiCopy, FiDownload, FiEdit2, FiKey, FiPlus, FiRefreshCw, FiShield, FiSlash, FiTrash2, FiUpload,
} from 'react-icons/fi';
import api from '../../utils/api';
import { CmsModal, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

const STAFF_MODULES = ['notices', 'calendar', 'syllabus', 'students', 'attendance', 'fees', 'website', 'downloads'];

const emptyForm = {
  role: 'teacher',
  name: '',
  email: '',
  loginId: '',
  password: '',
  issueResetToken: false,
  employeeId: '',
  department: 'Academics',
  designation: '',
  staffCategory: 'administrative',
  subjects: '',
  qualification: '',
  phone: '',
  assignedModules: ['notices', 'calendar'],
  rollNumber: '',
  grade: '10',
  section: 'A',
  classId: '',
  parentName: '',
  parentPhone: '',
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const [modal, setModal] = useState(null); // { mode: 'create' | 'edit', id?: string }
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [resetModal, setResetModal] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('name,email,role,loginId,password,rollNumber,grade,section\n');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [accRes, clsRes] = await Promise.all([
        api.get('/admin/accounts', { params: { role: roleFilter, status: statusFilter, search } }),
        api.get('/admin/classes'),
      ]);
      setAccounts(accRes.data?.data || []);
      setClasses(clsRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: 'create' });
  };

  const openEdit = (acc) => {
    const p = acc.profile || {};
    setForm({
      ...emptyForm,
      role: acc.role,
      name: acc.name || '',
      email: acc.email || '',
      loginId: acc.loginId || '',
      password: '',
      issueResetToken: false,
      employeeId: p.employeeId || '',
      department: p.department || 'Academics',
      designation: p.designation || '',
      staffCategory: p.staffCategory || 'administrative',
      subjects: Array.isArray(p.subjects) ? p.subjects.join(', ') : '',
      qualification: p.qualification || '',
      phone: p.phone || '',
      assignedModules: Array.isArray(p.assignedModules) ? p.assignedModules : ['notices', 'calendar'],
      rollNumber: p.rollNumber || '',
      grade: p.grade || '10',
      section: p.section || 'A',
      classId: p.class?._id || p.class || '',
      parentName: p.parentName || '',
      parentPhone: p.parentPhone || '',
    });
    setModal({ mode: 'edit', id: acc._id });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        const { data } = await api.post('/admin/accounts', form);
        toast.success('Account created securely');
        if (data?.resetPath) {
          setResetModal({
            name: form.name,
            resetUrl: `${window.location.origin}${data.resetPath}`,
            expiresAt: null,
          });
        }
      } else {
        await api.put(`/admin/accounts/${modal.id}`, form);
        toast.success('Account updated');
      }
      setModal(null);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (acc) => {
    try {
      await api.patch(`/admin/accounts/${acc._id}/status`, { isActive: !acc.isActive });
      toast.success(`Account ${acc.isActive ? 'deactivated' : 'activated'}`);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleIssueReset = async (acc) => {
    try {
      const { data } = await api.post(`/admin/accounts/${acc._id}/reset-token`);
      setResetModal({
        name: acc.name,
        resetUrl: `${window.location.origin}${data.resetPath}`,
        expiresAt: data.expiresAt,
      });
      toast.success('One-time password reset link generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate reset link');
    }
  };

  const handleDelete = async (acc) => {
    try {
      await api.delete(`/admin/accounts/${acc._id}`);
      toast.success('Account removed');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/admin/accounts/export', {
        params: { role: roleFilter },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `edumatrix-accounts${roleFilter ? `-${roleFilter}` : ''}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported (no passwords included)');
    } catch {
      toast.error('Export failed');
    }
  };

  const handleImportCsv = async (e) => {
    e.preventDefault();
    setImporting(true);
    try {
      const { data } = await api.post('/admin/accounts/import', { csvText });
      setImportResult(data.data);
      toast.success(`Imported ${data.data.created} account(s)`);
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'CSV import failed');
    } finally {
      setImporting(false);
    }
  };

  const toggleModule = (mod) => {
    setForm((p) => {
      const has = p.assignedModules.includes(mod);
      return {
        ...p,
        assignedModules: has ? p.assignedModules.filter((m) => m !== mod) : [...p.assignedModules, mod],
      };
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiShield className="text-cyan" size={20} />
            <h1 className="page-title">Account & Credential Management</h1>
          </div>
          <p className="page-sub">Manage Admin, Teacher, Faculty/Staff, and Student logins, IDs, status, resets, and CSV import/export.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleExportCsv}><FiDownload /> Export CSV</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setImportResult(null); setImportOpen(true); }}><FiUpload /> Import CSV</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}><FiPlus /> Create Account</button>
        </div>
      </div>

      <div className="filter-row">
        <input
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="Search name, email, or Login ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" style={{ width: 150 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
          <option value="staff">Faculty / Staff</option>
          <option value="student">Student</option>
        </select>
        <select className="input" style={{ width: 150 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>
        <button type="button" className="btn btn-ghost btn-sm" onClick={loadData}><FiRefreshCw /> Refresh</button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '1.5rem' }}><div className="skeleton-line" /></div>
        ) : accounts.length === 0 ? (
          <div className="empty"><div className="empty-title">No matching accounts</div></div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>User & Email</th>
                  <th>Login ID</th>
                  <th>Role</th>
                  <th>Details / Modules</th>
                  <th>Status & Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc._id}>
                    <td>
                      <div className="font-medium text-white">{acc.name}</div>
                      <div className="text-xs text-slate-400">{acc.email}</div>
                    </td>
                    <td className="font-mono text-xs text-cyan">{acc.loginId || '—'}</td>
                    <td>
                      <span className={`badge ${acc.role === 'admin' ? 'badge-cyan' : acc.role === 'teacher' ? 'badge-purple' : acc.role === 'staff' ? 'badge-amber' : 'badge-pink'}`}>
                        {acc.role}
                      </span>
                    </td>
                    <td className="text-xs text-slate-300">
                      {acc.role === 'teacher' && `${acc.profile?.department || ''} · ${(acc.profile?.subjects || []).join(', ') || 'General'}`}
                      {acc.role === 'staff' && `${acc.profile?.designation || ''} (${(acc.profile?.assignedModules || []).join(', ')})`}
                      {acc.role === 'student' && `Roll ${acc.profile?.rollNumber || '—'} · Grade ${acc.profile?.grade || ''}-${acc.profile?.section || ''}`}
                      {acc.role === 'admin' && 'Full System Administration'}
                    </td>
                    <td>
                      <span className={`badge ${acc.isActive ? 'badge-green' : 'badge-red'}`}>
                        {acc.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <div className="text-xs text-slate-400" style={{ marginTop: 3 }}>
                        Last login: {formatDisplayDate(acc.lastLogin)}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button type="button" className="btn-icon btn-icon-cyan" title="Edit account" onClick={() => openEdit(acc)}><FiEdit2 size={15} /></button>
                        <button type="button" className="btn-icon btn-icon-purple" title="Generate one-time password reset link" onClick={() => handleIssueReset(acc)}><FiKey size={15} /></button>
                        <button type="button" className="btn-icon" title={acc.isActive ? 'Deactivate' : 'Activate'} onClick={() => handleToggleStatus(acc)}>
                          {acc.isActive ? <FiSlash size={15} color="#fbbf24" /> : <FiCheckCircle size={15} color="#34d399" />}
                        </button>
                        <button type="button" className="btn-icon btn-icon-red" title="Delete account" onClick={() => handleDelete(acc)}><FiTrash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <CmsModal title={modal.mode === 'create' ? 'Create Authorized Account' : 'Update Account'} onClose={() => setModal(null)}>
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Role *</label>
                <select className="input" value={form.role} disabled={modal.mode === 'edit'} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
                  <option value="admin">School Admin</option>
                  <option value="teacher">Teacher</option>
                  <option value="staff">Faculty / Staff</option>
                  <option value="student">Student</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Full Name *</label>
                <input className="input" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">Email *</label>
                <input type="email" className="input" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="field">
                <label className="field-label">Unique Login ID</label>
                <input className="input" value={form.loginId} onChange={(e) => setForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="Auto-uses Employee/Roll ID if blank" />
              </div>
            </div>

            {modal.mode === 'create' && (
              <div style={{ padding: '0.75rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem', cursor: 'pointer' }} className="text-sm text-cyan">
                  <input type="checkbox" checked={form.issueResetToken} onChange={(e) => setForm((p) => ({ ...p, issueResetToken: e.target.checked }))} />
                  Generate one-time password setup link instead of typing initial password
                </label>
                {!form.issueResetToken && (
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label">Initial Password (min 8 characters) *</label>
                    <input type="password" className="input" required minLength={8} value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} placeholder="Minimum 8 characters" />
                  </div>
                )}
              </div>
            )}

            {(form.role === 'teacher' || form.role === 'staff') && (
              <div className="form-grid">
                <div className="field">
                  <label className="field-label">Employee ID *</label>
                  <input className="input" required={modal.mode === 'create'} disabled={modal.mode === 'edit'} value={form.employeeId} onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value }))} />
                </div>
                <div className="field">
                  <label className="field-label">Department *</label>
                  <input className="input" required value={form.department} onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))} />
                </div>
                {form.role === 'teacher' && (
                  <div className="field col-span-2">
                    <label className="field-label">Subjects (comma-separated)</label>
                    <input className="input" value={form.subjects} onChange={(e) => setForm((p) => ({ ...p, subjects: e.target.value }))} placeholder="Mathematics, Physics" />
                  </div>
                )}
                {form.role === 'staff' && (
                  <>
                    <div className="field">
                      <label className="field-label">Designation *</label>
                      <input className="input" required value={form.designation} onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))} placeholder="Librarian / Coordinator" />
                    </div>
                    <div className="field">
                      <label className="field-label">Category</label>
                      <select className="input" value={form.staffCategory} onChange={(e) => setForm((p) => ({ ...p, staffCategory: e.target.value }))}>
                        <option value="faculty">Faculty</option>
                        <option value="administrative">Administrative</option>
                        <option value="support">Support</option>
                      </select>
                    </div>
                    <div className="field col-span-2">
                      <label className="field-label">Authorized Portal Modules</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                        {STAFF_MODULES.map((m) => (
                          <label key={m} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }} className="text-xs text-slate-300 capitalize">
                            <input type="checkbox" checked={form.assignedModules.includes(m)} onChange={() => toggleModule(m)} />
                            {m}
                          </label>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {form.role === 'student' && (
              <div className="form-grid">
                <div className="field"><label className="field-label">Roll Number *</label><input className="input" required={modal.mode === 'create'} disabled={modal.mode === 'edit'} value={form.rollNumber} onChange={(e) => setForm((p) => ({ ...p, rollNumber: e.target.value }))} /></div>
                <div className="field"><label className="field-label">Class</label><select className="input" value={form.classId} onChange={(e) => setForm((p) => ({ ...p, classId: e.target.value }))}><option value="">Unassigned</option>{classes.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.grade}-{c.section})</option>)}</select></div>
                <div className="field"><label className="field-label">Grade *</label><input className="input" required value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))} /></div>
                <div className="field"><label className="field-label">Section *</label><input className="input" required value={form.section} onChange={(e) => setForm((p) => ({ ...p, section: e.target.value }))} /></div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Account'}</button>
            </div>
          </form>
        </CmsModal>
      )}

      {resetModal && (
        <CmsModal title={`One-Time Reset Link — ${resetModal.name}`} onClose={() => setResetModal(null)} size="modal-md">
          <p className="text-sm text-slate-300" style={{ marginBottom: '0.75rem' }}>
            Share this secure one-time link directly with the user. It is hashed in the database and cannot be retrieved again once closed.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input className="input font-mono text-xs" readOnly value={resetModal.resetUrl} />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(resetModal.resetUrl);
                toast.success('Copied link');
              }}
            >
              <FiCopy /> Copy
            </button>
          </div>
          {resetModal.expiresAt && <p className="text-xs text-slate-400">Expires: {new Date(resetModal.expiresAt).toLocaleString()}</p>}
        </CmsModal>
      )}

      {importOpen && (
        <CmsModal title="Bulk Import School Accounts (CSV)" onClose={() => setImportOpen(false)}>
          <form onSubmit={handleImportCsv}>
            <p className="text-xs text-slate-400" style={{ marginBottom: '0.75rem' }}>
              Required columns: <code>name,email,role</code> (teacher / staff / student). Optional: <code>loginId,password,rollNumber,employeeId,grade,section,department,designation</code>. Rows without an 8+ char password automatically receive one-time reset links.
            </p>
            <textarea className="input font-mono text-xs" rows={8} value={csvText} onChange={(e) => setCsvText(e.target.value)} />
            {importResult && (
              <div style={{ marginTop: '0.85rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }} className="text-xs text-slate-300">
                <div><strong>Created:</strong> {importResult.created} · <strong>Skipped:</strong> {importResult.skipped?.length || 0}</div>
                {(importResult.resetLinks || []).length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <strong>Generated Setup Links:</strong>
                    {importResult.resetLinks.map((rl) => (
                      <div key={rl.email} className="font-mono text-cyan">{rl.email}: {window.location.origin}{rl.resetPath}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setImportOpen(false)}>Close</button>
              <button type="submit" className="btn btn-primary" disabled={importing}>{importing ? 'Importing...' : 'Run CSV Import'}</button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}
