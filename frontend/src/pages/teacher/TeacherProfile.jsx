import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { FiLock, FiSave, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

export default function TeacherProfile() {
  const { user, profile, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [savingPass, setSavingPass] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setSavingName(true);
    try {
      const { data } = await api.put('/auth/profile', { name: name.trim() });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setSavingPass(true);
    try {
      const { data } = await api.put('/auth/change-password', passwords);
      if (data?.token) localStorage.setItem('sms_token', data.token);
      toast.success('Password updated');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title-row">
            <FiUser className="text-cyan" size={20} />
            <h1 className="page-title">Teacher Profile & Account</h1>
          </div>
          <p className="page-sub">Manage your account credentials and view your assigned teaching profile.</p>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
            Faculty Information
          </h3>
          <form onSubmit={handleProfileSave}>
            <div className="field">
              <label className="field-label">Full Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label className="field-label">Email</label>
              <input className="input" value={user?.email || ''} disabled />
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="field-label">Employee ID</label>
                <input className="input" value={profile?.employeeId || '—'} disabled />
              </div>
              <div className="field">
                <label className="field-label">Department</label>
                <input className="input" value={profile?.department || '—'} disabled />
              </div>
              <div className="field">
                <label className="field-label">Qualification</label>
                <input className="input" value={profile?.qualification || '—'} disabled />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Assigned Classes</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {(profile?.assignedClasses || []).length > 0 ? (
                  profile.assignedClasses.map((cls) => (
                    <span key={cls._id} className="badge badge-cyan">
                      {cls.name} ({cls.grade}-{cls.section})
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-400">No classes assigned</span>
                )}
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingName}>
              <FiSave /> {savingName ? 'Saving...' : 'Save Name'}
            </button>
          </form>
        </div>

        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 className="font-display font-semibold text-lg text-white" style={{ marginBottom: '1rem' }}>
            <FiLock style={{ verticalAlign: 'middle', marginRight: 6 }} /> Change Password
          </h3>
          <form onSubmit={handlePasswordChange}>
            <div className="field">
              <label className="field-label">Current Password</label>
              <input
                type="password"
                className="input"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
              />
            </div>
            <div className="field">
              <label className="field-label">New Password (min 6 chars)</label>
              <input
                type="password"
                className="input"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingPass}>
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
