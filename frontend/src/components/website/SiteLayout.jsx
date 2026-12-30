import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  FiPhone, FiMail, FiMapPin, FiChevronDown, FiMenu, FiX, FiLogIn, FiCalendar, FiDownload, FiBell
} from 'react-icons/fi';
import { useWebsite } from '../../context/WebsiteContext';
import '../../styles/website.css';

export default function SiteLayout({ children }) {
  const { schoolInfo, settings } = useWebsite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = (schoolInfo?.schoolName || 'EduMatrix Pro')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="site-root">
      {/* Top Info Bar */}
      <div className="site-topbar">
        <div className="site-container site-topbar-inner">
          <div className="site-topbar-info">
            {schoolInfo?.phone && (
              <span className="site-topbar-item"><FiPhone size={12} /> {schoolInfo.phone}</span>
            )}
            {schoolInfo?.email && (
              <span className="site-topbar-item"><FiMail size={12} /> {schoolInfo.email}</span>
            )}
            {!schoolInfo?.phone && !schoolInfo?.email && (
              <span className="site-topbar-item">
                <FiMapPin size={12} /> {schoolInfo?.schoolName || 'EduMatrix Pro Academy'} · {schoolInfo?.officeHours || 'Mon–Sat'}
              </span>
            )}
          </div>
          <div className="site-topbar-links">
            <Link to="/notices" className="site-topbar-item"><FiBell size={12} /> Notices</Link>
            <Link to="/calendar" className="site-topbar-item"><FiCalendar size={12} /> Calendar</Link>
            <Link to="/downloads" className="site-topbar-item"><FiDownload size={12} /> Downloads</Link>
            <Link to="/careers" className="site-topbar-item">Careers</Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="site-header">
        <div className="site-container site-nav-inner">
          <Link to="/" className="site-brand">
            <div className="site-brand-crest">
              {settings?.logoUrl ? (
                <img src={settings.logoUrl} alt={schoolInfo?.schoolName || 'School Logo'} />
              ) : (
                initials || 'E'
              )}
            </div>
            <div>
              <div className="site-brand-title">{schoolInfo?.schoolName || 'EduMatrix Pro Academy'}</div>
              <div className="site-brand-sub">{schoolInfo?.gradesOffered || 'School & Digital Campus'}</div>
            </div>
          </Link>

          <ul className="site-nav-links">
            <li><NavLink to="/" end className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Home</NavLink></li>
            <li><NavLink to="/about" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>About</NavLink></li>
            <li><NavLink to="/academics" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Academics</NavLink></li>
            <li><NavLink to="/faculty" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Faculty</NavLink></li>
            <li><NavLink to="/activities" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Activities</NavLink></li>
            <li><NavLink to="/gallery" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Gallery</NavLink></li>
            <li className="site-dropdown">
              <NavLink to="/facilities" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>
                Campus <FiChevronDown size={13} />
              </NavLink>
              <div className="site-dropdown-menu">
                <Link to="/facilities" className="site-dropdown-item">Facilities Overview</Link>
                <Link to="/facilities/library" className="site-dropdown-item">Library & Reading Hall</Link>
                <Link to="/facilities/science-lab" className="site-dropdown-item">Science & STEM Labs</Link>
                <Link to="/facilities/computer-lab" className="site-dropdown-item">Computer Lab</Link>
                <Link to="/facilities/sports" className="site-dropdown-item">Sports & Athletics</Link>
                <Link to="/facilities/transportation" className="site-dropdown-item">Transportation</Link>
                <Link to="/alumni" className="site-dropdown-item">Alumni & Achievements</Link>
                <Link to="/calendar" className="site-dropdown-item">School Calendar</Link>
                <Link to="/downloads" className="site-dropdown-item">Downloads & Circulars</Link>
                <Link to="/careers" className="site-dropdown-item">Careers</Link>
              </div>
            </li>
            <li><NavLink to="/admissions" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Admissions</NavLink></li>
            <li><NavLink to="/notices" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Notices</NavLink></li>
            <li><NavLink to="/contact" className={({ isActive }) => `site-nav-link${isActive ? ' active' : ''}`}>Contact</NavLink></li>
          </ul>

          <div className="site-nav-actions">
            <div className="site-dropdown">
              <Link to="/portal/login" className="site-portal-btn">
                <FiLogIn size={15} /> Portal Login <FiChevronDown size={13} />
              </Link>
              <div className="site-dropdown-menu" style={{ left: 'auto', right: 0, minWidth: '220px' }}>
                <Link to="/portal/admin/login" className="site-dropdown-item">Admin Login Portal</Link>
                <Link to="/portal/teacher/login" className="site-dropdown-item">Teacher Login Portal</Link>
                <Link to="/portal/staff/login" className="site-dropdown-item">Faculty &amp; Staff Portal</Link>
                <Link to="/portal/student/login" className="site-dropdown-item">Student Login Portal</Link>
                <Link to="/portal/login" className="site-dropdown-item">All Portals Overview</Link>
              </div>
            </div>
            <button
              type="button"
              className="site-mobile-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <div className={`site-mobile-drawer${mobileOpen ? ' open' : ''}`}>
          <div className="site-mobile-grid">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About School' },
              { to: '/academics', label: 'Academics' },
              { to: '/faculty', label: 'Faculty & Staff' },
              { to: '/activities', label: 'Activities & Events' },
              { to: '/gallery', label: 'Gallery' },
              { to: '/facilities', label: 'Facilities' },
              { to: '/admissions', label: 'Admissions' },
              { to: '/notices', label: 'Notice Board' },
              { to: '/calendar', label: 'School Calendar' },
              { to: '/downloads', label: 'Downloads' },
              { to: '/alumni', label: 'Alumni & Awards' },
              { to: '/careers', label: 'Careers' },
              { to: '/contact', label: 'Contact Us' },
              { to: '/portal/admin/login', label: 'Admin Login' },
              { to: '/portal/teacher/login', label: 'Teacher Login' },
              { to: '/portal/staff/login', label: 'Staff Login' },
              { to: '/portal/student/login', label: 'Student Login' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `site-mobile-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      {/* Institutional Footer */}
      <footer className="site-footer">
        <div className="site-container">
          <div className="site-footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
                <div className="site-brand-crest">
                  {settings?.logoUrl ? (
                    <img src={settings.logoUrl} alt={schoolInfo?.schoolName || 'School Logo'} />
                  ) : (
                    initials || 'E'
                  )}
                </div>
                <div>
                  <div style={{ color: '#fff', fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.1rem' }}>
                    {schoolInfo?.schoolName || 'EduMatrix Pro Academy'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {schoolInfo?.tagline || 'Learning with Purpose'}
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.7, marginBottom: '1rem' }}>
                {settings?.footerText || schoolInfo?.introduction}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <Link to="/portal/login" className="site-btn site-btn-gold" style={{ padding: '0.55rem 1.05rem', fontSize: '0.84rem' }}>
                  <FiLogIn size={14} /> Portal Hub
                </Link>
                <Link to="/portal/student/login" className="site-btn" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.16)' }}>Student</Link>
                <Link to="/portal/teacher/login" className="site-btn" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.16)' }}>Teacher</Link>
                <Link to="/portal/staff/login" className="site-btn" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.16)' }}>Staff</Link>
                <Link to="/portal/admin/login" className="site-btn" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem', background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.16)' }}>Admin</Link>
              </div>
            </div>

            <div>
              <h4>School</h4>
              <ul>
                <li><Link to="/about">About School</Link></li>
                <li><Link to="/academics">Academics & Curriculum</Link></li>
                <li><Link to="/faculty">Faculty & Staff</Link></li>
                <li><Link to="/activities">Activities & Events</Link></li>
                <li><Link to="/gallery">Photo & Video Gallery</Link></li>
                <li><Link to="/alumni">Alumni & Achievements</Link></li>
              </ul>
            </div>

            <div>
              <h4>Campus & Info</h4>
              <ul>
                <li><Link to="/admissions">Admissions</Link></li>
                <li><Link to="/notices">Notice Board</Link></li>
                <li><Link to="/facilities">Campus Facilities</Link></li>
                <li><Link to="/calendar">Academic Calendar</Link></li>
                <li><Link to="/downloads">Downloads & Forms</Link></li>
                <li><Link to="/careers">Careers</Link></li>
              </ul>
            </div>

            <div>
              <h4>Contact Office</h4>
              <ul>
                {schoolInfo?.address && <li style={{ color: '#cbd5e1' }}>{schoolInfo.address}</li>}
                {schoolInfo?.phone && <li>Phone: {schoolInfo.phone}</li>}
                {schoolInfo?.email && <li>Email: {schoolInfo.email}</li>}
                {schoolInfo?.admissionsEmail && <li>Admissions: {schoolInfo.admissionsEmail}</li>}
                {schoolInfo?.officeHours && <li style={{ color: '#94a3b8' }}>{schoolInfo.officeHours}</li>}
                <li style={{ marginTop: '0.75rem' }}>
                  <Link to="/contact" style={{ color: '#93c5fd', fontWeight: 600 }}>Send an Enquiry →</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="site-footer-bottom">
            <span>© {new Date().getFullYear()} {schoolInfo?.schoolName || 'EduMatrix Pro Academy'}. All rights reserved.</span>
            <span>Integrated School Website & Digital Campus Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
