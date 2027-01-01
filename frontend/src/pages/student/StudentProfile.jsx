import React, { useState, useEffect } from 'react';
import { FiSave, FiLock } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { PageHeader, FormField } from '../../components/shared/UI';

export default function StudentProfile() {
  const { user, profile, updateUser } = useAuth();
  const [name,    setName]    = useState(user?.name || '');
  const [pwd,     setPwd]     = useState({ current:'', newP:'', confirm:'' });
  const [saving1, setSaving1] = useState(false);
  const [saving2, setSaving2] = useState(false);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const initials = user?.name?.split(' ').map(c=>c[0]).join('').slice(0,2).toUpperCase() || '??';

  const saveName = async e => {
    e.preventDefault();
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving1(true);
    try {
      const { data } = await api.put('/auth/profile', { name });
      updateUser({ name: data.user.name });
      toast.success('Name updated ✅');
    } catch { toast.error('Update failed'); }
    finally { setSaving1(false); }
  };

  const changePwd = async e => {
    e.preventDefault();
    if (!pwd.current)             { toast.error('Current password required'); return; }
    if (pwd.newP !== pwd.confirm) { toast.error('Passwords do not match'); return; }
    if (pwd.newP.length < 8)      { toast.error('Min 8 characters'); return; }
    setSaving2(true);
    try {
      const { data } = await api.put('/auth/change-password', { currentPassword: pwd.current, newPassword: pwd.newP });
      if (data?.token) localStorage.setItem('sms_token', data.token);
      toast.success('Password changed ✅');
      setPwd({ current:'', newP:'', confirm:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving2(false); }
  };

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your account details" badge={{ text:'ACCOUNT', color:'pink' }} />

      {/* Profile header */}
      <div className="card card-glow mb-5" style={{ padding:'1.5rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'1.25rem', marginBottom:'1.5rem' }}>
          <div className="avatar avatar-lg avatar-pink">{initials}</div>
          <div>
            <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.25rem', fontWeight:700, color:'#f1f5f9' }}>{user?.name}</h2>
            <p style={{ fontSize:'0.875rem', color:'#64748b' }}>{user?.email}</p>
            <span className="badge badge-pink" style={{ marginTop:'0.375rem', display:'inline-flex' }}>Student</span>
          </div>
        </div>

        {/* Details grid */}
        {profile && (
          <div style={{ background:'rgba(255,255,255,0.02)', borderRadius:'0.625rem', padding:'1rem', border:'1px solid rgba(255,255,255,0.05)' }}>
            <div className="page-grid grid-3">
              {[
                { l:'Roll Number',   v:profile.rollNumber },
                { l:'Grade',         v:`${profile.grade}-${profile.section}` },
                { l:'Class',         v:profile.class?.name||'—' },
                { l:'Phone',         v:profile.phone||'—' },
                { l:'Parent',        v:profile.parentName||'—' },
                { l:'Parent Phone',  v:profile.parentPhone||'—' },
                { l:'Address',       v:profile.address||'—' },
                { l:'Admitted',      v:profile.admissionDate?new Date(profile.admissionDate).toLocaleDateString('en-IN',{month:'long',year:'numeric'}):'—' },
                { l:'Fee Status',    v:profile.feeStatus||'—' },
              ].map(d => (
                <div key={d.l}>
                  <p style={{ fontSize:'0.68rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.2rem' }}>{d.l}</p>
                  <p style={{ fontSize:'0.875rem', fontWeight:500, color:'#f1f5f9' }}>{d.v}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="page-grid grid-2">
        {/* Edit name */}
        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Edit Display Name</h3>
          <form onSubmit={saveName}>
            <FormField label="Full Name">
              <input value={name} onChange={e=>setName(e.target.value)} className="input" placeholder="Your full name" />
            </FormField>
            <button type="submit" disabled={saving1} className="btn btn-primary btn-full" style={{ marginTop:'0.5rem' }}>
              {saving1 ? <div className="spinner spinner-sm" /> : <FiSave size={13} />}
              Save Name
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card card-glow" style={{ padding:'1.25rem' }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'0.95rem', color:'#f1f5f9', marginBottom:'1rem' }}>Change Password</h3>
          <form onSubmit={changePwd}>
            <FormField label="Current Password">
              <input type="password" value={pwd.current} onChange={e=>setPwd(p=>({...p,current:e.target.value}))} className="input" placeholder="••••••••" />
            </FormField>
            <FormField label="New Password">
              <input type="password" value={pwd.newP} onChange={e=>setPwd(p=>({...p,newP:e.target.value}))} className="input" placeholder="Min 6 characters" />
            </FormField>
            <FormField label="Confirm New Password">
              <input type="password" value={pwd.confirm} onChange={e=>setPwd(p=>({...p,confirm:e.target.value}))} className="input" placeholder="Repeat new password" />
            </FormField>
            <button type="submit" disabled={saving2} className="btn btn-ghost btn-full" style={{ marginTop:'0.25rem' }}>
              {saving2 ? <div className="spinner spinner-sm" /> : <FiLock size={13} />}
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
