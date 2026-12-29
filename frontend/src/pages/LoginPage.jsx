import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiZap, FiShield, FiKey, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // Secure First-Time Admin Setup (only active when 0 admins exist in edumatrix_school)
  const [needsSetup, setNeedsSetup] = useState(false);
  const [mode, setMode] = useState('login'); // 'login' | 'setup' | 'forgot' | 'reset'

  const [setupForm, setSetupForm] = useState({ name: '', loginId: 'ADM001', email: '', password: '', confirmPassword: '' });
  const [forgotId, setForgotId] = useState('');
  const [resetForm, setResetForm] = useState({ token: '', newPassword: '' });

  const { login, fetchMe } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/setup-status')
      .then((res) => {
        if (res.data?.needsSetup) setNeedsSetup(true);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error('Please enter your Email or Login ID and password');
      return;
    }
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password);
      navigate(`/portal/${user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFirstAdminSetup = async (e) => {
    e.preventDefault();
    if (setupForm.password.length < 8) {
      toast.error('Admin password must be at least 8 characters');
      return;
    }
    if (setupForm.password !== setupForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/setup-admin', {
        name: setupForm.name,
        loginId: setupForm.loginId,
        email: setupForm.email,
        password: setupForm.password,
      });
      localStorage.setItem('sms_token', data.token);
      await fetchMe();
      toast.success('School Administrator account created securely!');
      navigate('/portal/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Setup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotId.trim()) {
      toast.error('Enter your registered Email or Login ID');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier: forgotId.trim() });
      toast.success(data.message || 'Password reset request logged');
      setMode('login');
      setForgotId('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResetWithToken = async (e) => {
    e.preventDefault();
    if (!resetForm.token.trim() || resetForm.newPassword.length < 8) {
      toast.error('Valid reset token and password (min 8 chars) required');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', resetForm);
      toast.success(data.message || 'Password updated');
      setResetForm({ token: '', newPassword: '' });
      setMode('login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid" style={{
      minHeight: '100vh', background: '#050810', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '1rem', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '-80px', left: '25%', width: '350px', height: '350px', background: 'rgba(0,229,255,0.05)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', right: '20%', width: '300px', height: '300px', background: 'rgba(124,58,237,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '440px', animation: 'slideUp 0.4s ease' }}>
        <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
          <Link to="/" style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            &larr; Back to School Website
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px', margin: '0 auto 1.15rem', borderRadius: '1rem',
            background: 'rgba(13,21,41,0.8)', border: '1px solid rgba(0,229,255,0.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
            boxShadow: '0 0 24px rgba(0,229,255,0.1)', animation: 'pulseGlow 2.5s ease-in-out infinite',
          }}>🎓</div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.875rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>
            EduMatrix <span style={{ background: 'linear-gradient(135deg,#00e5ff,#7c3aed)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Pro</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.75rem' }}>Unified School ERP Portal</p>
          <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <span className="badge badge-cyan">ADMIN</span>
            <span className="badge badge-purple">TEACHER</span>
            <span className="badge badge-green">STAFF</span>
            <span className="badge badge-pink">STUDENT</span>
          </div>
        </div>

        <div className="card card-glow" style={{ padding: '2rem' }}>
          {needsSetup && mode === 'login' && (
            <div style={{
              marginBottom: '1.25rem',
              padding: '0.85rem 1rem',
              borderRadius: '0.65rem',
              background: 'rgba(0,229,255,0.08)',
              border: '1px solid rgba(0,229,255,0.25)',
            }}>
              <p style={{ fontSize: '0.82rem', color: '#e2e8f0', marginBottom: '0.5rem' }}>
                No School Administrator account exists yet in <code>edumatrix_school</code>.
              </p>
              <button type="button" className="btn btn-primary btn-sm btn-full" onClick={() => setMode('setup')}>
                <FiShield size={14} /> Create Initial School Admin Account
              </button>
            </div>
          )}

          {mode === 'login' && (
            <>
              <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.125rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '1.25rem' }}>
                Portal Sign In
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="field">
                  <label className="field-label">Email or Login ID</label>
                  <div style={{ position: 'relative' }}>
                    <FiMail size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Email address or Login ID (e.g. ADM001)"
                      className="input input-icon-left"
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <FiLock size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input
                      type={show ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="input input-icon-left input-icon-right"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      aria-label="Toggle password visibility"
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', padding: '0.25rem' }}
                    >
                      {show ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ padding: '0.75rem' }}>
                  {loading ? <div className="spinner spinner-sm" /> : <FiZap size={15} />}
                  {loading ? 'Authenticating...' : 'Sign In'}
                </button>
              </form>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.78rem' }}>
                <button type="button" onClick={() => setMode('forgot')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                  Forgot password?
                </button>
                <button type="button" onClick={() => setMode('reset')} style={{ background: 'none', border: 'none', color: '#00e5ff', cursor: 'pointer' }}>
                  Use reset token
                </button>
              </div>
            </>
          )}

          {mode === 'setup' && (
            <>
              <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '0.4rem' }}>
                Initial Administrator Setup
              </h2>
              <p className="text-xs text-slate-400" style={{ marginBottom: '1rem' }}>
                Your password is hashed directly in MongoDB and never stored in plain text.
              </p>
              <form onSubmit={handleFirstAdminSetup}>
                <div className="field">
                  <label className="field-label">Full Name *</label>
                  <div style={{ position: 'relative' }}>
                    <FiUser size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input className="input input-icon-left" required value={setupForm.name} onChange={(e) => setSetupForm((p) => ({ ...p, name: e.target.value }))} placeholder="School Administrator" />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Admin Login ID</label>
                    <input className="input" value={setupForm.loginId} onChange={(e) => setSetupForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="ADM001" />
                  </div>
                  <div className="field">
                    <label className="field-label">Admin Email *</label>
                    <input type="email" className="input" required value={setupForm.email} onChange={(e) => setSetupForm((p) => ({ ...p, email: e.target.value }))} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label className="field-label">Password (min 8 chars) *</label>
                    <input type="password" minLength={8} className="input" required value={setupForm.password} onChange={(e) => setSetupForm((p) => ({ ...p, password: e.target.value }))} />
                  </div>
                  <div className="field">
                    <label className="field-label">Confirm Password *</label>
                    <input type="password" minLength={8} className="input" required value={setupForm.confirmPassword} onChange={(e) => setSetupForm((p) => ({ ...p, confirmPassword: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-ghost flex-1" onClick={() => setMode('login')}>Back</button>
                  <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                    {loading ? 'Creating...' : 'Create Admin'}
                  </button>
                </div>
              </form>
            </>
          )}

          {mode === 'forgot' && (
            <>
              <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '0.5rem' }}>
                Request Password Reset
              </h2>
              <p className="text-xs text-slate-400" style={{ marginBottom: '1rem' }}>
                Submits a hashed reset request and alerts the School Administrator to issue a verified password reset.
              </p>
              <form onSubmit={handleForgotPassword}>
                <div className="field">
                  <label className="field-label">Registered Email or Login ID *</label>
                  <input className="input" required value={forgotId} onChange={(e) => setForgotId(e.target.value)} placeholder="Email or Login ID" />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-ghost flex-1" onClick={() => setMode('login')}>Back</button>
                  <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                    {loading ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </>
          )}

          {mode === 'reset' && (
            <>
              <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.1rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '0.5rem' }}>
                Complete Password Reset
              </h2>
              <form onSubmit={handleResetWithToken}>
                <div className="field">
                  <label className="field-label">Reset Token *</label>
                  <div style={{ position: 'relative' }}>
                    <FiKey size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input className="input input-icon-left" required value={resetForm.token} onChange={(e) => setResetForm((p) => ({ ...p, token: e.target.value }))} />
                  </div>
                </div>
                <div className="field">
                  <label className="field-label">New Password (min 8 chars) *</label>
                  <input type="password" minLength={8} className="input" required value={resetForm.newPassword} onChange={(e) => setResetForm((p) => ({ ...p, newPassword: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-ghost flex-1" onClick={() => setMode('login')}>Back</button>
                  <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                    {loading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', color: '#475569', fontSize: '0.7rem', fontFamily: "'JetBrains Mono',monospace", marginTop: '1.5rem' }}>
          EduMatrix Pro © {new Date().getFullYear()} — Role-Protected Campus Portal
        </p>
      </div>
    </div>
  );
}
