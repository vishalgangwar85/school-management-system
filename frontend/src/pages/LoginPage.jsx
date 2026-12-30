import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiMail, FiLock, FiEye, FiEyeOff, FiShield, FiBookOpen, FiBriefcase, FiUser, FiArrowRight,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../utils/api';

const PORTALS = {
  admin: {
    role: 'admin',
    path: '/portal/admin/login',
    badge: 'ADMIN PORTAL',
    title: 'Admin Login Portal',
    subtitle: 'School ERP, Accounts, Academics & Website CMS',
    placeholder: 'Admin Email or Login ID',
    accent: '#00e5ff',
    border: 'rgba(0,229,255,0.25)',
    bgGlow: 'rgba(0,229,255,0.08)',
    icon: FiShield,
  },
  teacher: {
    role: 'teacher',
    path: '/portal/teacher/login',
    badge: 'TEACHER PORTAL',
    title: 'Teacher Login Portal',
    subtitle: 'Classes, Attendance, Marks, Syllabus & Leaves',
    placeholder: 'Teacher Email or Employee Login ID',
    accent: '#a78bfa',
    border: 'rgba(167,139,250,0.28)',
    bgGlow: 'rgba(167,139,250,0.08)',
    icon: FiBookOpen,
  },
  staff: {
    role: 'staff',
    path: '/portal/staff/login',
    badge: 'FACULTY & STAFF PORTAL',
    title: 'Staff Login Portal',
    subtitle: 'Notices, Calendar, Attendance & Assigned Modules',
    placeholder: 'Staff Email or Employee Login ID',
    accent: '#34d399',
    border: 'rgba(52,211,153,0.28)',
    bgGlow: 'rgba(52,211,153,0.08)',
    icon: FiBriefcase,
  },
  student: {
    role: 'student',
    path: '/portal/student/login',
    badge: 'STUDENT PORTAL',
    title: 'Student Login Portal',
    subtitle: 'Attendance, Marks, Report Cards, Fees & Syllabus',
    placeholder: 'Student Email or Login ID',
    accent: '#f472b6',
    border: 'rgba(244,114,182,0.28)',
    bgGlow: 'rgba(244,114,182,0.08)',
    icon: FiUser,
  },
};

const PORTAL_LIST = [PORTALS.admin, PORTALS.teacher, PORTALS.staff, PORTALS.student];

export default function LoginPage({ portalRole = null }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [show, setShow]             = useState(false);
  const [loading, setLoading]       = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authError, setAuthError]   = useState('');

  const { login } = useAuth();
  const navigate  = useNavigate();

  const activePortal = portalRole && PORTALS[portalRole] ? PORTALS[portalRole] : null;

  useEffect(() => {
    setIdentifier('');
    setPassword('');
    setShow(false);
    setAuthError('');
  }, [portalRole]);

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
    setAuthError('');
    if (!identifier.trim() || !password) {
      const msg = 'Please enter your Email / Login ID and password';
      setAuthError(msg);
      toast.error(msg);
      return;
    }
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password, activePortal ? activePortal.role : null);
      navigate(`/portal/${user.role}/dashboard`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const RoleIcon = activePortal ? activePortal.icon : FiShield;

  return (
    <div className="bg-grid" style={{
      minHeight: '100vh', background: '#050810', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '1.5rem 1rem', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: '-80px', left: '25%', width: '350px', height: '350px', background: 'rgba(0,229,255,0.05)', borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', right: '20%', width: '300px', height: '300px', background: 'rgba(124,58,237,0.07)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: activePortal ? '440px' : '780px', animation: 'slideUp 0.4s ease' }}>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Link to="/" style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            &larr; Back to School Website
          </Link>
          {activePortal && (
            <Link to="/portal/login" style={{ fontSize: '0.8rem', color: activePortal.accent }}>
              All Login Portals &rarr;
            </Link>
          )}
        </div>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '60px', height: '60px', margin: '0 auto 1rem', borderRadius: '1rem',
            background: 'rgba(13,21,41,0.85)',
            border: `1px solid ${activePortal ? activePortal.border : 'rgba(0,229,255,0.2)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: activePortal ? activePortal.accent : '#00e5ff',
            boxShadow: `0 0 24px ${activePortal ? activePortal.bgGlow : 'rgba(0,229,255,0.1)'}`,
          }}>
            <RoleIcon size={26} />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.75rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>
            EduMatrix <span style={{ background: 'linear-gradient(135deg,#00e5ff,#7c3aed)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Pro</span>
          </h1>
          <p style={{ fontSize: '0.7rem', color: activePortal ? activePortal.accent : '#64748b', fontFamily: "'JetBrains Mono',monospace", textTransform: 'uppercase', letterSpacing: '0.14em' }}>
            {activePortal ? activePortal.badge : 'Select Your Role Portal'}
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
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1', flex: 1 }}>
              <strong style={{ color: '#00e5ff', display: 'block' }}>First-Time Setup Required (0 Accounts Exist)</strong>
              {!activePortal || activePortal.role === 'admin'
                ? 'Create your initial School Admin account first, then create Teacher, Staff, and Student logins.'
                : 'No accounts exist yet. Have your School Admin complete initial setup first so your account can be created.'}
            </div>
            <Link to="/portal/setup" className="btn btn-primary btn-sm">
              <FiShield size={13} /> Setup Admin
            </Link>
          </div>
        )}

        {!activePortal ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              {PORTAL_LIST.map((p) => {
                const Icon = p.icon;
                return (
                  <Link
                    key={p.role}
                    to={p.path}
                    className="card card-glow card-hover"
                    style={{
                      padding: '1.35rem',
                      border: `1px solid ${p.border}`,
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{
                          width: '40px', height: '40px', borderRadius: '0.65rem',
                          background: p.bgGlow, border: `1px solid ${p.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', color: p.accent,
                        }}>
                          <Icon size={19} />
                        </div>
                        <span style={{ fontSize: '0.65rem', fontFamily: "'JetBrains Mono',monospace", color: p.accent, letterSpacing: '0.08em' }}>
                          {p.badge}
                        </span>
                      </div>
                      <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.08rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.35rem' }}>
                        {p.title}
                      </h2>
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>{p.subtitle}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: p.accent, paddingTop: '0.65rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <span>Open {p.role.charAt(0).toUpperCase() + p.role.slice(1)} Login</span>
                      <FiArrowRight size={15} />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
              Need to activate or recover your password?{' '}
              <Link to="/portal/reset-password" style={{ color: '#00e5ff' }}>
                Reset Password with One-Time Token &rarr;
              </Link>
            </div>
          </>
        ) : (
          <div className="card card-glow" style={{ padding: '1.75rem', border: `1px solid ${activePortal.border}` }}>
            {/* Quick switcher across all 4 separate portals */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.35rem', marginBottom: '1.35rem' }}>
              {PORTAL_LIST.map((p) => {
                const isCur = p.role === activePortal.role;
                return (
                  <Link
                    key={p.role}
                    to={p.path}
                    style={{
                      textAlign: 'center',
                      padding: '0.42rem 0.25rem',
                      borderRadius: '0.45rem',
                      fontSize: '0.74rem',
                      fontWeight: isCur ? 700 : 500,
                      textDecoration: 'none',
                      color: isCur ? '#050810' : '#94a3b8',
                      background: isCur ? p.accent : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${isCur ? p.accent : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    {p.role === 'staff' ? 'Staff' : p.role.charAt(0).toUpperCase() + p.role.slice(1)}
                  </Link>
                );
              })}
            </div>

            <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: '1.15rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>
              {activePortal.title}
            </h2>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
              {activePortal.subtitle}
            </p>

            {authError && (
              <div style={{
                marginBottom: '1rem',
                padding: '0.75rem 0.9rem',
                borderRadius: '0.6rem',
                background: 'rgba(248,113,113,0.1)',
                border: '1px solid rgba(248,113,113,0.35)',
                color: '#fca5a5',
                fontSize: '0.8rem',
                lineHeight: 1.45,
              }}>
                {authError}
              </div>
            )}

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
                    placeholder={activePortal.placeholder}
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

              <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ padding: '0.7rem' }}>
                {loading ? <div className="spinner spinner-sm" /> : `Sign In to ${activePortal.role.charAt(0).toUpperCase() + activePortal.role.slice(1)} Portal`}
              </button>
            </form>

            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <Link to="/portal/reset-password" style={{ fontSize: '0.78rem', color: activePortal.accent }}>
                Reset Password with Token &rarr;
              </Link>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Role-verified access
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
