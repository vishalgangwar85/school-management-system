import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../utils/api';

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [show, setShow]             = useState(false);
  const [loading, setLoading]       = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  useEffect(() => {
    let active = true;
    api.get('/auth/setup-status')
      .then((res) => {
        if (active && res.data?.needsInitialAdmin) setNeedsSetup(true);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error('Please enter your Email / Login ID and password');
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

  return (
    <div className="bg-grid" style={{
      minHeight: '100vh', background: '#050810', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '1rem', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '-80px', left: '25%', width: '350px', height: '350px', background: 'rgba(0,229,255,0.05)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', right: '20%', width: '300px', height: '300px', background: 'rgba(124,58,237,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '420px', animation: 'slideUp 0.4s ease' }}>
        <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
          <Link to="/" style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            &larr; Back to School Website
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px', height: '64px', margin: '0 auto 1.25rem', borderRadius: '1rem',
            background: 'rgba(13,21,41,0.8)', border: '1px solid rgba(0,229,255,0.18)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
            boxShadow: '0 0 24px rgba(0,229,255,0.1)', animation: 'pulseGlow 2.5s ease-in-out infinite',
          }}>🎓</div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.875rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>
            EduMatrix <span style={{ background: 'linear-gradient(135deg,#00e5ff,#7c3aed)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Pro</span>
          </h1>
          <p style={{ fontSize: '0.68rem', color: '#475569', fontFamily: "'JetBrains Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            Admin · Teacher · Staff · Student Portal
          </p>
        </div>

        {needsSetup && (
          <div style={{
            marginBottom: '1rem',
            padding: '0.9rem 1rem',
            borderRadius: '0.75rem',
            background: 'rgba(0,229,255,0.08)',
            border: '1px solid rgba(0,229,255,0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
              <strong style={{ color: '#00e5ff', display: 'block' }}>First-Time Setup Ready</strong>
              No administrator account configured yet.
            </div>
            <Link to="/portal/setup" className="btn btn-primary btn-sm">
              <FiShield size={13} /> Setup Admin
            </Link>
          </div>
        )}

        <div className="card card-glow" style={{ padding: '2rem', border: '1px solid rgba(0,229,255,0.15)' }}>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.125rem', fontWeight: 600, color: '#f1f5f9', marginBottom: '1.5rem' }}>Sign In</h2>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label">Email Address or Login ID</label>
              <div className="input-wrapper">
                <FiMail size={14} className="input-icon input-icon-l" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="input input-icon-left"
                  placeholder="Email or Login ID"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="field" style={{ marginBottom: '1.25rem' }}>
              <label className="field-label">Password</label>
              <div className="input-wrapper">
                <FiLock size={14} className="input-icon input-icon-l" />
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input input-icon-left input-icon-right"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <span className="input-icon input-icon-r" onClick={() => setShow(!show)}>
                  {show ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                </span>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ padding: '0.6875rem' }}>
              {loading ? <div className="spinner spinner-sm" /> : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <Link to="/portal/reset-password" style={{ fontSize: '0.78rem', color: '#00e5ff' }}>
              Reset Password with Token &rarr;
            </Link>
            <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
              Accounts managed by School Admin
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
