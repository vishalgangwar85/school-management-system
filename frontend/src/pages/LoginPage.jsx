import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiZap } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DEMOS = [
  { role:'Admin',   email:'admin@school.com',  password:'Admin@123',   color:'cyan'   },
  { role:'Teacher', email:'sarah@school.com',  password:'Teacher@123', color:'purple' },
  { role:'Student', email:'aryan@school.com',  password:'Student@123', color:'pink'   },
];

export default function LoginPage() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [show,     setShow]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Fill in all fields'); return; }
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(`/portal/${user.role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (d) => {
    setEmail(d.email);
    setPassword(d.password);
    toast(`${d.role} credentials filled`, { icon:'⚡' });
  };

  return (
    <div className="bg-grid" style={{
      minHeight:'100vh', background:'#050810', display:'flex', alignItems:'center',
      justifyContent:'center', padding:'1rem', position:'relative', overflow:'hidden'
    }}>
      {/* Ambient glows */}
      <div style={{ position:'absolute', top:'-80px', left:'25%', width:'350px', height:'350px', background:'rgba(0,229,255,0.05)', borderRadius:'50%', filter:'blur(100px)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-80px', right:'20%', width:'300px', height:'300px', background:'rgba(124,58,237,0.07)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:'420px', animation:'slideUp 0.4s ease' }}>
        <div style={{ marginBottom:'1rem', textAlign:'left' }}>
          <Link to="/" style={{ fontSize:'0.8rem', color:'#94a3b8', display:'inline-flex', alignItems:'center', gap:'0.35rem' }}>
            &larr; Back to School Website
          </Link>
        </div>
        {/* Branding */}
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <div style={{
            width:'64px', height:'64px', margin:'0 auto 1.25rem', borderRadius:'1rem',
            background:'rgba(13,21,41,0.8)', border:'1px solid rgba(0,229,255,0.18)',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.8rem',
            boxShadow:'0 0 24px rgba(0,229,255,0.1)', animation:'pulseGlow 2.5s ease-in-out infinite'
          }}>🎓</div>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.875rem', fontWeight:700, color:'#f1f5f9', marginBottom:'0.25rem' }}>
            EduMatrix <span style={{ background:'linear-gradient(135deg,#00e5ff,#7c3aed)', WebkitBackgroundClip:'text', backgroundClip:'text', WebkitTextFillColor:'transparent' }}>Pro</span>
          </h1>
          <p style={{ color:'#475569', fontSize:'0.875rem', marginBottom:'0.75rem' }}>School Management System</p>
          <div style={{ display:'flex', gap:'0.375rem', justifyContent:'center', flexWrap:'wrap' }}>
            <span className="badge badge-cyan">FULL STACK</span>
            <span className="badge badge-purple">JWT AUTH</span>
            <span className="badge badge-pink">SOLO BUILD</span>
          </div>
        </div>

        {/* Card */}
        <div className="card card-glow" style={{ padding:'2rem' }}>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.125rem', fontWeight:600, color:'#f1f5f9', marginBottom:'1.5rem' }}>Sign In</h2>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom:'1rem' }}>
              <label style={{ display:'block', fontSize:'0.68rem', fontWeight:600, color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.375rem' }}>Email Address</label>
              <div style={{ position:'relative' }}>
                <FiMail size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'#64748b' }} />
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@school.com" className="input input-icon-left" />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:'1.5rem' }}>
              <label style={{ display:'block', fontSize:'0.68rem', fontWeight:600, color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.375rem' }}>Password</label>
              <div style={{ position:'relative' }}>
                <FiLock size={14} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'#64748b' }} />
                <input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="input input-icon-left input-icon-right" />
                <button type="button" onClick={()=>setShow(!show)} style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#64748b', cursor:'pointer', display:'flex', padding:'0.25rem' }}>
                  {show ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ padding:'0.75rem' }}>
              {loading ? <div className="spinner spinner-sm" /> : <FiZap size={15} />}
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Demo divider */}
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', margin:'1.5rem 0' }}>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.05)' }} />
            <span style={{ fontSize:'0.65rem', color:'#475569', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.1em' }}>Quick Demo</span>
            <div style={{ flex:1, height:'1px', background:'rgba(255,255,255,0.05)' }} />
          </div>

          {/* Demo buttons */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem' }}>
            {DEMOS.map(d => (
              <button key={d.role} onClick={() => fillDemo(d)} style={{
                padding:'0.5rem 0.25rem', borderRadius:'0.5rem', background:'transparent', cursor:'pointer',
                border:`1px solid rgba(${d.color==='cyan'?'0,229,255':d.color==='purple'?'124,58,237':'236,72,153'},0.15)`,
                display:'flex', flexDirection:'column', alignItems:'center', gap:'4px', transition:'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor=`rgba(${d.color==='cyan'?'0,229,255':d.color==='purple'?'124,58,237':'236,72,153'},0.35)`}
              onMouseLeave={e => e.currentTarget.style.borderColor=`rgba(${d.color==='cyan'?'0,229,255':d.color==='purple'?'124,58,237':'236,72,153'},0.15)`}
              >
                <span className={`badge badge-${d.color}`}>{d.role}</span>
                <span style={{ fontSize:'0.6rem', color:'#475569', fontFamily:"'JetBrains Mono',monospace", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', width:'100%', textAlign:'center' }}>{d.email.split('@')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign:'center', color:'#334155', fontSize:'0.7rem', fontFamily:"'JetBrains Mono',monospace", marginTop:'1.5rem' }}>
          EduMatrix Pro © {new Date().getFullYear()} — Node.js + React + MongoDB
        </p>
      </div>
    </div>
  );
}
