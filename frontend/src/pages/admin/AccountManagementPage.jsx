import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FiDownload, FiEdit2, FiKey, FiPlus, FiRefreshCw, FiShield, FiTrash2, FiUpload, FiUserCheck, FiUsers,
} from 'react-icons/fi';
import api from '../../utils/api';
import { downloadAuthorizedCsv, parseCsvText } from '../../utils/csv';
import { CmsModal, formatDisplayDate } from '../../components/admin/WebsiteCmsHelpers';

const STAFF_EMPTY = {
  name: '', email: '', loginId: '', password: '', employeeId: '',
  designation: '', department: 'Administration', category: 'administrative',
  qualification: '', phone: '', salary: '',
};

const CSV_TEMPLATES = {
  students: 'name,email,loginId,rollNumber,grade,section,phone,parentName,parentPhone\n',
  teachers: 'name,email,loginId,employeeId,department,qualification,phone\n',
  staff: 'name,email,loginId,employeeId,designation,department,phone\n',
};

export default function AccountManagementPage() {
  const [tab, setTab] = useState('users'); // 'users' | 'staff' | 'csv'
  const [users, setUsers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [resetModal, setResetModal] = useState(null);
  const [resetPass, setResetPass] = useState('');
  const [adminModal, setAdminModal] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', loginId: '', password: '' });

  const [staffModal, setStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffForm, setStaffForm] = useState(STAFF_EMPTY);
  const [saving, setSaving] = useState(false);

  const [importRole, setImportRole] = useState('students');
  const [csvText, setCsvText] = useState('');
  const [batchPassword, setBatchPassword] = useState('');
  const [importResult, setImportResult] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        api.get('/erp/users', { params: { role: roleFilter, search } }),
        api.get('/erp/staff'),
      ]);
      setUsers(uRes.data?.data || []);
      setStaff(sRes.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleToggleActive = async (u) => {
    try {
      await api.patch(`/erp/users/${u._id}/status`, { isActive: !u.isActive });
      toast.success(u.isActive ? 'Account deactivated' : 'Account activated');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModal || resetPass.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/erp/users/${resetModal._id}/reset-password`, {
        newPassword: resetPass,
        mustChangePassword: true,
      });
      toast.success('Password reset securely (user prompted to change on next sign-in)');
      setResetModal(null);
      setResetPass('');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (adminForm.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setSaving(true);
    try {
      await api.post('/erp/users', adminForm);
      toast.success('Administrator account created');
      setAdminModal(false);
      setAdminForm({ name: '', email: '', loginId: '', password: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Creation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStaff = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingStaff) {
        await api.put(`/erp/staff/${editingStaff}`, staffForm);
        toast.success('Staff profile updated');
      } else {
        if (staffForm.password.length < 8) {
          toast.error('Initial password must be at least 8 characters');
          setSaving(false);
          return;
        }
        await api.post('/erp/staff', staffForm);
        toast.success('Staff account created');
      }
      setStaffModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = async (id) => {
    try {
      await api.delete(`/erp/staff/${id}`);
      toast.success('Staff account removed');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCsvFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result || ''));
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    const rows = parseCsvText(csvText);
    if (rows.length === 0) {
      toast.error('Paste valid CSV data with a header row and at least 1 record row');
      return;
    }
    if (batchPassword.length < 8 && !rows.every((r) => String(r.password || '').length >= 8)) {
      toast.error('Provide a batch initial password (>= 8 chars) or a password column on each row');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post(`/erp/import/${importRole}`, { rows, defaultPassword: batchPassword });
      setImportResult(data);
      toast.success(`Imported ${data.createdCount} ${importRole} accounts`);
      loadData();
    } catch (err) {
      const res = err.response?.data;
      if (res) setImportResult(res);
      toast.error(res?.message || 'Import validation failed');
    } finally {
      setSaving(false);
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATES[importRole]], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${importRole}-import-template.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiShield className="text-cyan" size={20} />
            <h1 className="page-title">Accounts, Staff & Import/Export</h1>
          </div>
          <p className="page-sub">
            Manage Admin, Teacher, Faculty/Staff & Student credentials, account statuses, and CSV data import/export.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdminModal(true)}>
            <FiPlus /> New Admin
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditingStaff(null); setStaffForm(STAFF_EMPTY); setStaffModal(true); }}>
            <FiPlus /> Add Faculty / Staff
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadData}>
            <FiRefreshCw />
          </button>
        </div>
      </div>

      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          <FiUsers style={{ verticalAlign: 'middle', marginRight: 6 }} /> All Portal Accounts ({users.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'staff' ? 'active' : ''}`} onClick={() => setTab('staff')}>
          <FiUserCheck style={{ verticalAlign: 'middle', marginRight: 6 }} /> Faculty & Staff ({staff.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'csv' ? 'active' : ''}`} onClick={() => setTab('csv')}>
          <FiUpload style={{ verticalAlign: 'middle', marginRight: 6 }} /> CSV Import / Export
        </button>
      </div>

      {tab === 'users' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="filter-row">
            <input
              className="input"
              style={{ maxWidth: 260 }}
              placeholder="Search name, email, or Login ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {['', 'admin', 'teacher', 'staff', 'student'].map((r) => (
              <button key={r || 'all'} type="button" className={`filter-chip ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>
                {r || 'All Roles'}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="skeleton-line" />
          ) : users.length === 0 ? (
            <div className="empty"><div className="empty-title">No matching accounts</div></div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>User</th><th>Login ID</th><th>Role</th><th>Status</th><th>Last Login</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="font-medium text-white">{u.name}</div>
                        <div className="text-xs text-slate-400">{u.email}</div>
                      </td>
                      <td className="font-mono text-xs text-cyan">{u.loginId || '—'}</td>
                      <td><span className="badge badge-purple uppercase">{u.role}</span></td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                        {u.mustChangePassword && <span className="badge badge-amber" style={{ marginLeft: 4 }}>Reset Pending</span>}
                      </td>
                      <td className="text-xs text-slate-400">{u.lastLogin ? formatDisplayDate(u.lastLogin) : 'Never'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleToggleActive(u)}>
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setResetModal(u); setResetPass(''); }}>
                            <FiKey size={13} /> Reset Password
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'staff' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          {staff.length === 0 ? (
            <div className="empty">
              <div className="empty-title">No non-teaching faculty or administrative staff yet</div>
              <div className="empty-sub">Create Staff accounts with their own Login ID, role category, and responsibilities.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Name & Email</th><th>Emp ID</th><th>Designation & Dept</th><th>Category</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {staff.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <div className="font-medium text-white">{s.user?.name}</div>
                        <div className="text-xs text-slate-400">{s.user?.email}</div>
                      </td>
                      <td className="font-mono text-xs text-cyan">{s.employeeId}</td>
                      <td>
                        <div>{s.designation}</div>
                        <div className="text-xs text-slate-400">{s.department}</div>
                      </td>
                      <td><span className="badge badge-green capitalize">{s.category}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button
                            type="button"
                            className="btn-icon btn-icon-cyan"
                            onClick={() => {
                              setEditingStaff(s._id);
                              setStaffForm({
                                name: s.user?.name || '',
                                email: s.user?.email || '',
                                loginId: s.user?.loginId || s.employeeId,
                                password: '',
                                employeeId: s.employeeId,
                                designation: s.designation,
                                department: s.department,
                                category: s.category,
                                qualification: s.qualification || '',
                                phone: s.phone || '',
                                salary: s.salary || '',
                              });
                              setStaffModal(true);
                            }}
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button type="button" className="btn-icon btn-icon-red" onClick={() => handleDeleteStaff(s._id)}>
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'csv' && (
        <div className="grid-2" style={{ gap: '1.25rem' }}>
          <form onSubmit={handleImportSubmit} className="card" style={{ padding: '1.25rem' }}>
            <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>
              Validated CSV Account Import
            </h3>
            <p className="text-xs text-slate-400" style={{ marginBottom: '1rem' }}>
              Accounts are created with bcrypt-hashed passwords (`mustChangePassword: true`). No passwords are hardcoded.
            </p>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Target Role</label>
                <select className="input" value={importRole} onChange={(e) => setImportRole(e.target.value)}>
                  <option value="students">Students</option>
                  <option value="teachers">Teachers</option>
                  <option value="staff">Faculty / Staff</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label">Batch Initial Password (min 8 chars) *</label>
                <input type="password" className="input" minLength={8} value={batchPassword} onChange={(e) => setBatchPassword(e.target.value)} placeholder="Set initial password" required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={downloadTemplate}>
                <FiDownload /> Download Header Template
              </button>
              <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
                <FiUpload /> Load CSV File
                <input type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={handleCsvFile} />
              </label>
            </div>
            <div className="field">
              <label className="field-label">CSV Content</label>
              <textarea
                className="input"
                rows={7}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={CSV_TEMPLATES[importRole]}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Importing...' : `Import ${importRole}`}
            </button>
            {importResult && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: 8, background: 'rgba(255,255,255,0.03)' }} className="text-xs">
                <div className="text-green">Created: {importResult.createdCount || 0}</div>
                <div className="text-amber">Skipped: {importResult.skippedCount || 0}</div>
                {(importResult.errors || []).slice(0, 6).map((er, i) => (
                  <div key={i} className="text-red">{er}</div>
                ))}
              </div>
            )}
          </form>

          <div className="card" style={{ padding: '1.25rem', height: 'fit-content' }}>
            <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '0.75rem' }}>
              Authorized CSV Exports
            </h3>
            <p className="text-xs text-slate-400" style={{ marginBottom: '1rem' }}>
              Downloads verified portal directories without exposing password hashes or secrets.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => downloadAuthorizedCsv('students')}>
                <FiDownload /> Export Students Directory (.csv)
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => downloadAuthorizedCsv('teachers')}>
                <FiDownload /> Export Teachers Directory (.csv)
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => downloadAuthorizedCsv('staff')}>
                <FiDownload /> Export Faculty & Staff Directory (.csv)
              </button>
            </div>
          </div>
        </div>
      )}

      {resetModal && (
        <CmsModal title={`Reset Password — ${resetModal.name}`} onClose={() => setResetModal(null)} size="modal-sm">
          <form onSubmit={handleResetPassword}>
            <div className="field">
              <label className="field-label">New Temporary Password (min 8 chars) *</label>
              <input type="password" minLength={8} className="input" required value={resetPass} onChange={(e) => setResetPass(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setResetModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Updating...' : 'Reset Password'}</button>
            </div>
          </form>
        </CmsModal>
      )}

      {adminModal && (
        <CmsModal title="Create School Administrator" onClose={() => setAdminModal(false)} size="modal-md">
          <form onSubmit={handleCreateAdmin}>
            <div className="form-grid">
              <div className="field"><label className="field-label">Full Name *</label><input className="input" required value={adminForm.name} onChange={(e) => setAdminForm((p) => ({ ...p, name: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Login ID</label><input className="input" value={adminForm.loginId} onChange={(e) => setAdminForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="ADM002" /></div>
              <div className="field"><label className="field-label">Email *</label><input type="email" className="input" required value={adminForm.email} onChange={(e) => setAdminForm((p) => ({ ...p, email: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Password (min 8 chars) *</label><input type="password" minLength={8} className="input" required value={adminForm.password} onChange={(e) => setAdminForm((p) => ({ ...p, password: e.target.value }))} /></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setAdminModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Create Admin'}</button>
            </div>
          </form>
        </CmsModal>
      )}

      {staffModal && (
        <CmsModal title={editingStaff ? 'Edit Staff Account' : 'Add Faculty / Staff Account'} onClose={() => setStaffModal(false)}>
          <form onSubmit={handleSaveStaff}>
            <div className="form-grid">
              <div className="field"><label className="field-label">Full Name *</label><input className="input" required value={staffForm.name} onChange={(e) => setStaffForm((p) => ({ ...p, name: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Email *</label><input type="email" className="input" required value={staffForm.email} onChange={(e) => setStaffForm((p) => ({ ...p, email: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Employee ID *</label><input className="input" required value={staffForm.employeeId} onChange={(e) => setStaffForm((p) => ({ ...p, employeeId: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Login ID</label><input className="input" value={staffForm.loginId} onChange={(e) => setStaffForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="Defaults to Employee ID" /></div>
              {!editingStaff && (
                <div className="field"><label className="field-label">Initial Password (min 8 chars) *</label><input type="password" minLength={8} className="input" required value={staffForm.password} onChange={(e) => setStaffForm((p) => ({ ...p, password: e.target.value }))} /></div>
              )}
              <div className="field"><label className="field-label">Designation *</label><input className="input" required value={staffForm.designation} onChange={(e) => setStaffForm((p) => ({ ...p, designation: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Department</label><input className="input" value={staffForm.department} onChange={(e) => setStaffForm((p) => ({ ...p, department: e.target.value }))} /></div>
              <div className="field">
                <label className="field-label">Category</label>
                <select className="input" value={staffForm.category} onChange={(e) => setStaffForm((p) => ({ ...p, category: e.target.value }))}>
                  {['administrative', 'faculty_support', 'library', 'lab', 'transport', 'accounts', 'other'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="field"><label className="field-label">Phone</label><input className="input" value={staffForm.phone} onChange={(e) => setStaffForm((p) => ({ ...p, phone: e.target.value }))} /></div>
              <div className="field"><label className="field-label">Qualification</label><input className="input" value={staffForm.qualification} onChange={(e) => setStaffForm((p) => ({ ...p, qualification: e.target.value }))} /></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setStaffModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Account'}</button>
            </div>
          </form>
        </CmsModal>
      )}
    </div>
  );
}
