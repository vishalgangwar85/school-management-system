import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiKey, FiLock } from 'react-icons/fi';
import api from '../utils/api';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('token')) {
      window.history.replaceState({}, '', '/portal/reset-password');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      toast.error('Please enter your one-time reset token');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token: token.trim(), newPassword });
      toast.success(data.message || 'Password updated cleanly');
      navigate('/portal/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-grid" style={{ minHeight: '100vh', background: '#050810', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '430px' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/portal/login" style={{ fontSize: '0.82rem', color: '#94a3b8' }}>&larr; Back to Sign In</Link>
        </div>
        <div className="card card-glow" style={{ padding: '2rem', border: '1px solid rgba(0,229,255,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
            <FiKey className="text-cyan" size={20} />
            <h1 className="font-display text-xl font-bold text-white">Reset Portal Password</h1>
          </div>
          <p className="text-xs text-slate-400" style={{ marginBottom: '1.25rem' }}>
            Use the one-time reset token issued by your School Administrator to set a new password.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">One-Time Reset Token *</label>
              <input className="input" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste reset token" />
            </div>
            <div className="field">
              <label className="field-label">New Password (min 8 characters) *</label>
              <div className="input-wrapper">
                <FiLock size={14} className="input-icon input-icon-l" />
                <input type="password" className="input input-icon-left" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" />
              </div>
            </div>
            <div className="field">
              <label className="field-label">Confirm Password *</label>
              <div className="input-wrapper">
                <FiLock size={14} className="input-icon input-icon-l" />
                <input type="password" className="input input-icon-left" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary btn-full">
              {saving ? 'Resetting...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
