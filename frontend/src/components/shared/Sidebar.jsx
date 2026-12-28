import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiUsers, FiUserCheck, FiBook, FiCalendar,
  FiDollarSign, FiBarChart2, FiLogOut, FiMenu, FiX, FiAward, FiSettings
} from 'react-icons/fi';

const NAV = {
  admin:   [
    { to:'/admin',            icon:FiHome,        label:'Dashboard'  },
    { to:'/admin/students',   icon:FiUsers,       label:'Students'   },
    { to:'/admin/teachers',   icon:FiUserCheck,   label:'Teachers'   },
    { to:'/admin/classes',    icon:FiBook,        label:'Classes'    },
    { to:'/admin/attendance', icon:FiCalendar,    label:'Attendance' },
    { to:'/admin/fees',       icon:FiDollarSign,  label:'Fees'       },
    { to:'/admin/analytics',  icon:FiBarChart2,   label:'Analytics'  },
  ],
  teacher: [
    { to:'/teacher',            icon:FiHome,      label:'Dashboard'  },
    { to:'/teacher/students',   icon:FiUsers,     label:'My Students'},
    { to:'/teacher/attendance', icon:FiCalendar,  label:'Attendance' },
    { to:'/teacher/marks',      icon:FiAward,     label:'Marks'      },
  ],
  student: [
    { to:'/student',            icon:FiHome,        label:'Dashboard' },
    { to:'/student/attendance', icon:FiCalendar,    label:'Attendance'},
    { to:'/student/marks',      icon:FiAward,       label:'My Marks'  },
    { to:'/student/fees',       icon:FiDollarSign,  label:'Fees'      },
    { to:'/student/profile',    icon:FiSettings,    label:'Profile'   },
  ],
};

const AVATAR_CLASSES = { admin:'avatar-cyan', teacher:'avatar-purple', student:'avatar-pink' };
const BADGE_CLASSES  = { admin:'badge-cyan',  teacher:'badge-purple',  student:'badge-pink'  };
const ROLE_LABELS    = { admin:'Administrator', teacher:'Educator', student:'Learner' };

function SidebarContent({ user, links, initials, avatarCls, badgeCls, onNavClick, onLogout }) {
  return (
    <>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🎓</div>
        <div>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:'0.9rem', color:'#f1f5f9', lineHeight:1.2 }}>EduMatrix</div>
          <div style={{ fontSize:'0.6rem', color:'#475569', fontFamily:"'JetBrains Mono',monospace", textTransform:'uppercase', letterSpacing:'0.1em' }}>Pro</div>
        </div>
      </div>

      {/* User */}
      <div className="sidebar-user">
        <div className="sidebar-user-card">
          <div className={`avatar avatar-md ${avatarCls}`}>{initials}</div>
          <div className="min-w-0">
            <div style={{ fontSize:'0.875rem', fontWeight:600, color:'#f1f5f9', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</div>
            <span className={`badge ${badgeCls} mt-1`} style={{marginTop:'3px',display:'inline-flex'}}>{ROLE_LABELS[user?.role]}</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-label">Menu</div>
        {links.map(({ to, icon:Icon, label }) => (
          <NavLink key={to} to={to} end={to===`/${user?.role}`} onClick={onNavClick}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={15} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="sidebar-footer">
        <button onClick={onLogout} className="nav-link nav-link-danger w-full" style={{background:'none',border:'1px solid transparent',width:'100%'}}>
          <FiLogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links    = NAV[user?.role] || [];
  const initials = user?.name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() || '??';
  const avatarCls= AVATAR_CLASSES[user?.role] || 'avatar-cyan';
  const badgeCls = BADGE_CLASSES[user?.role]  || 'badge-cyan';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {/* Mobile toggle */}
      <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>

      {/* Overlay */}
      <div className={`mobile-overlay${open ? ' show' : ''}`} onClick={() => setOpen(false)} />

      {/* Desktop */}
      <aside className="sidebar">
        <SidebarContent user={user} links={links} initials={initials} avatarCls={avatarCls} badgeCls={badgeCls} onNavClick={() => setOpen(false)} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <aside className="sidebar mobile-open">
          <SidebarContent user={user} links={links} initials={initials} avatarCls={avatarCls} badgeCls={badgeCls} onNavClick={() => setOpen(false)} onLogout={handleLogout} />
        </aside>
      )}
    </>
  );
}
