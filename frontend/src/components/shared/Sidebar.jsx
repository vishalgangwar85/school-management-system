import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiUsers, FiUserCheck, FiBook, FiCalendar,
  FiDollarSign, FiBarChart2, FiLogOut, FiMenu, FiX, FiAward, FiSettings,
  FiGlobe, FiClock, FiBookOpen, FiBell, FiUser, FiLayers, FiShield
} from 'react-icons/fi';

const NAV = {
  admin:   [
    { to:'/portal/admin/dashboard',  icon:FiHome,        label:'Dashboard'    },
    { to:'/portal/admin/accounts',   icon:FiShield,      label:'Accounts & IDs'},
    { to:'/portal/admin/academics',  icon:FiLayers,      label:'Academics ERP'},
    { to:'/portal/admin/students',   icon:FiUsers,       label:'Students'     },
    { to:'/portal/admin/teachers',   icon:FiUserCheck,   label:'Teachers'     },
    { to:'/portal/admin/classes',    icon:FiBook,        label:'Classes'      },
    { to:'/portal/admin/attendance', icon:FiCalendar,    label:'Attendance'   },
    { to:'/portal/admin/fees',       icon:FiDollarSign,  label:'Fees'         },
    { to:'/portal/admin/analytics',  icon:FiBarChart2,   label:'Analytics'    },
    { to:'/portal/admin/timetable',  icon:FiClock,       label:'Timetable'    },
    { to:'/portal/admin/website',    icon:FiGlobe,       label:'Website CMS'  },
    { to:'/',                        icon:FiGlobe,       label:'Public Website'},
  ],
  teacher: [
    { to:'/portal/teacher/dashboard',   icon:FiHome,     label:'Dashboard'     },
    { to:'/portal/teacher/students',    icon:FiUsers,    label:'My Students'   },
    { to:'/portal/teacher/attendance',  icon:FiCalendar, label:'Attendance'    },
    { to:'/portal/teacher/marks',       icon:FiAward,    label:'Marks'         },
    { to:'/portal/teacher/academics',   icon:FiLayers,   label:'Syllabus & Exams'},
    { to:'/portal/teacher/assignments', icon:FiBookOpen, label:'Assignments'   },
    { to:'/portal/teacher/calendar',    icon:FiClock,    label:'Calendar & Leaves'},
    { to:'/portal/teacher/notices',     icon:FiBell,     label:'Notices'       },
    { to:'/portal/teacher/profile',     icon:FiUser,     label:'Profile'       },
    { to:'/',                           icon:FiGlobe,    label:'Public Website'},
  ],
  staff: [
    { to:'/portal/staff/dashboard',     icon:FiHome,     label:'Dashboard'     },
    { to:'/portal/staff/modules',       icon:FiLayers,   label:'Assigned Modules'},
    { to:'/portal/staff/calendar',      icon:FiCalendar, label:'Calendar & Leaves'},
    { to:'/portal/staff/notices',       icon:FiBell,     label:'Notices'       },
    { to:'/portal/staff/profile',       icon:FiUser,     label:'Profile'       },
    { to:'/',                           icon:FiGlobe,    label:'Public Website'},
  ],
  student: [
    { to:'/portal/student/dashboard',   icon:FiHome,       label:'Dashboard'     },
    { to:'/portal/student/attendance',  icon:FiCalendar,   label:'Attendance'    },
    { to:'/portal/student/marks',       icon:FiAward,      label:'Marks & Results'},
    { to:'/portal/student/fees',        icon:FiDollarSign, label:'Fees & Receipts'},
    { to:'/portal/student/academics',   icon:FiLayers,     label:'Syllabus & Study'},
    { to:'/portal/student/assignments', icon:FiBookOpen,   label:'Assignments'   },
    { to:'/portal/student/calendar',    icon:FiClock,      label:'Calendar & Leaves'},
    { to:'/portal/student/notices',     icon:FiBell,       label:'Notices'       },
    { to:'/portal/student/timetable',   icon:FiBook,       label:'Timetable'     },
    { to:'/portal/student/profile',     icon:FiSettings,   label:'Profile'       },
    { to:'/',                           icon:FiGlobe,      label:'Public Website'},
  ],
};

const AVATAR_CLASSES = { admin:'avatar-cyan', teacher:'avatar-purple', staff:'avatar-green', student:'avatar-pink' };
const BADGE_CLASSES  = { admin:'badge-cyan',  teacher:'badge-purple',  staff:'badge-green',  student:'badge-pink'  };
const ROLE_LABELS    = { admin:'Administrator', teacher:'Educator', staff:'Staff / Faculty', student:'Learner' };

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
          <NavLink key={to} to={to} end={to==='/' || to===`/portal/${user?.role}/dashboard`} onClick={onNavClick}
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

  const handleLogout = () => {
    const role = user?.role;
    logout();
    navigate(role ? `/portal/${role}/login` : '/portal/login');
  };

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
