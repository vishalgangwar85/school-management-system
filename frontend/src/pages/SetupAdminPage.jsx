import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiLock, FiMail, FiShield, FiUser } from 'react-icons/fi';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function SetupAdminPage() {
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', loginId: '', password: '', confirmPassword: '' });

  const { applySession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get('/auth/setup-status')
      .then((res) => {
        if (active) setAllowed(Boolean(res.data?.needsInitialAdmin));
      })
      .catch(() => {
        if (active) setAllowed(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => { active = false; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/setup-admin', {
        name: form.name,
        email: form.email,
        loginId: form.loginId,
        password: form.password,
      });
      await applySession(data.token, data.user);
      toast.success('Administrator account created securely!');
      navigate('/portal/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-grid" style={{ minHeight: '100vh', background: '#050810', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/portal/login" style={{ fontSize: '0.82rem', color: '#94a3b8' }}>&larr; Back to Portal Login</Link>
        </div>

        <div className="card card-glow" style={{ padding: '2rem', border: '1px solid rgba(0,229,255,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.75rem' }}>
            <FiShield className="text-cyan" size={22} />
            <h1 className="font-display text-xl font-bold text-white">Initial Administrator Setup</h1>
          </div>

          {checking ? (
            <div style={{ padding: '1.5rem 0', textAlign: 'center' }}><div className="spinner spinner-md" style={{ margin: '0 auto' }} /></div>
          ) : !allowed ? (
            <div>
              <p className="text-sm text-slate-300" style={{ marginBottom: '1rem' }}>
                An administrator account already exists in EduMatrix Pro. Initial setup is locked for security.
              </p>
              <Link to="/portal/login" className="btn btn-primary btn-full">Go to Portal Sign In</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <p className="text-xs text-slate-400" style={{ marginBottom: '1.25rem' }}>
                Enter your own Administrator credentials below. Passwords are stored strictly as salted bcrypt hashes and never exposed in code or logs.
              </p>
              <div className="field">
                <label className="field-label">Full Name *</label>
                <div className="input-wrapper">
                  <FiUser size={14} className="input-icon input-icon-l" />
                  <input className="input input-icon-left" required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Administrator Name" />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Administrator Email *</label>
                <div className="input-wrapper">
                  <FiMail size={14} className="input-icon input-icon-l" />
                  <input type="email" className="input input-icon-left" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="admin@yourschool.org" />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Login ID (Optional)</label>
                <input className="input" value={form.loginId} onChange={(e) => setForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="ADM001" />
              </div>
              <div className="field">
                <label className="field-label">Password (min 8 characters) *</label>
                <div className="input-wrapper">
                  <FiLock size={14} className="input-icon input-icon-l" />
                  <input type="password" className="input input-icon-left" required minLength={8} value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} placeholder="Strong password" />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Confirm Password *</label>
                <div className="input-wrapper">
                  <FiLock size={14} className="input-icon input-icon-l" />
                  <input type="password" className="input input-icon-left" required minLength={8} value={form.confirmPassword} onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))} placeholder="Re-enter password" />
                </div>
              </div>
              <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
                {submitting ? 'Creating Account...' : 'Create Administrator Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
