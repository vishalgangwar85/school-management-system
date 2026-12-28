import React from 'react';

/* ── StatCard ──────────────────────────────────────────── */
export const StatCard = ({ icon: Icon, label, value, sub, color = 'cyan' }) => (
  <div className={`stat-card stat-card-${color}`}>
    <div className="flex flex-between flex-center">
      <div>
        <div style={{ fontSize:'0.68rem', color:'#64748b', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.3rem' }}>{label}</div>
        <div className={`font-display text-2xl font-bold text-${color}`} style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.6rem', fontWeight:700, color: color==='cyan'?'#00e5ff':color==='purple'?'#a78bfa':color==='pink'?'#f472b6':color==='green'?'#34d399':color==='amber'?'#fbbf24':color==='red'?'#f87171':'#f1f5f9' }}>{value ?? '—'}</div>
        {sub && <div style={{ fontSize:'0.75rem', color:'#64748b', marginTop:'0.2rem' }}>{sub}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon stat-icon-${color}`}><Icon size={20} /></div>
      )}
    </div>
  </div>
);

/* ── PageHeader ────────────────────────────────────────── */
export const PageHeader = ({ title, subtitle, actions, badge }) => (
  <div className="page-header">
    <div>
      <div className="page-title-row">
        <h1 className="page-title">{title}</h1>
        {badge && <span className={`badge badge-${badge.color||'cyan'}`}>{badge.text}</span>}
      </div>
      {subtitle && <p className="page-sub">{subtitle}</p>}
    </div>
    {actions && <div className="page-actions">{actions}</div>}
  </div>
);

/* ── Modal ─────────────────────────────────────────────── */
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal modal-${size}`}>
        <div className="modal-header">
          <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, fontSize:'1rem', color:'#f1f5f9' }}>{title}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

/* ── ConfirmDialog ─────────────────────────────────────── */
export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, loading }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title || 'Confirm'} size="sm">
    <p style={{ color:'#94a3b8', fontSize:'0.875rem', marginBottom:'1.25rem' }}>{message || 'Are you sure?'}</p>
    <div className="flex gap-3">
      <button onClick={onClose}   className="btn btn-ghost flex-1">Cancel</button>
      <button onClick={onConfirm} disabled={loading} className="btn btn-danger flex-1">
        {loading ? <div className="spinner spinner-sm" /> : 'Delete'}
      </button>
    </div>
  </Modal>
);

/* ── Skeleton ──────────────────────────────────────────── */
export const Skeleton = ({ lines = 4 }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', padding:'0.5rem' }}>
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="skeleton-line" style={{ width: i===0?'35%':i%2===0?'75%':'100%' }} />
    ))}
  </div>
);

/* ── EmptyState ────────────────────────────────────────── */
export const EmptyState = ({ icon = '📭', title = 'No data found', subtitle, action }) => (
  <div className="empty">
    <div className="empty-icon">{icon}</div>
    <div className="empty-title">{title}</div>
    {subtitle && <div className="empty-sub">{subtitle}</div>}
    {action && <div style={{ marginTop:'1rem' }}>{action}</div>}
  </div>
);

/* ── SearchBar ─────────────────────────────────────────── */
export const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="input-wrapper" style={{ position:'relative' }}>
    <svg style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'#64748b', width:'15px', height:'15px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input input-icon-left" style={{ minWidth:'220px' }} />
  </div>
);

/* ── Pagination ────────────────────────────────────────── */
export const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;
  return (
    <div className="pagination">
      <button className="page-btn" onClick={() => onChange(page-1)} disabled={page===1}>‹</button>
      {Array.from({ length: pages }, (_,i) => i+1).map(i => (
        <button key={i} className={`page-btn${i===page?' active':''}`} onClick={() => onChange(i)}>{i}</button>
      ))}
      <button className="page-btn" onClick={() => onChange(page+1)} disabled={page===pages}>›</button>
    </div>
  );
};

/* ── StatusBadge ───────────────────────────────────────── */
export const StatusBadge = ({ status }) => {
  const map = { present:'badge-green', absent:'badge-red', late:'badge-amber', excused:'badge-purple', paid:'badge-green', pending:'badge-amber', overdue:'badge-red', partial:'badge-cyan' };
  return <span className={`badge ${map[status]||'badge-cyan'}`}>{status}</span>;
};

/* ── GradeBadge ────────────────────────────────────────── */
export const GradeBadge = ({ grade }) => {
  const map = { 'A+':'badge-green', 'A':'badge-green', 'B+':'badge-cyan', 'B':'badge-cyan', 'C':'badge-amber', 'D':'badge-amber', 'F':'badge-red' };
  return <span className={`badge ${map[grade]||'badge-purple'}`}>{grade}</span>;
};

/* ── ProgressBar ───────────────────────────────────────── */
export const ProgressBar = ({ value, max = 100, color = 'cyan' }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="progress-wrap">
      <div className={`progress-fill progress-${color}`} style={{ width:`${pct}%` }} />
    </div>
  );
};

/* ── FormField ─────────────────────────────────────────── */
export const FormField = ({ label, error, required, children, className = '' }) => (
  <div className={`field ${className}`} style={{ marginBottom:'0.875rem' }}>
    {label && (
      <label className="field-label">
        {label}{required && <span style={{ color:'#f87171', marginLeft:'3px' }}>*</span>}
      </label>
    )}
    {children}
    {error && <div className="field-error">{error}</div>}
  </div>
);

/* ── FullPageLoader ─────────────────────────────────────── */
export const FullPageLoader = () => (
  <div style={{ minHeight:'100vh', background:'#050810', display:'flex', alignItems:'center', justifyContent:'center' }}>
    <div className="spinner spinner-lg" />
  </div>
);
