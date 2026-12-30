import React from 'react';
import './styles.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WebsiteProvider } from './context/WebsiteContext';

import LoginPage         from './pages/LoginPage';
import SetupAdminPage    from './pages/SetupAdminPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminLayout       from './pages/admin/AdminLayout';
import TeacherLayout     from './pages/teacher/TeacherLayout';
import StaffLayout       from './pages/staff/StaffLayout';
import StudentLayout     from './pages/student/StudentLayout';

import HomePage       from './pages/website/HomePage';
import AboutPage      from './pages/website/AboutPage';
import AcademicsPage  from './pages/website/AcademicsPage';
import FacultyPage    from './pages/website/FacultyPage';
import ActivitiesPage from './pages/website/ActivitiesPage';
import GalleryPage    from './pages/website/GalleryPage';
import AdmissionsPage from './pages/website/AdmissionsPage';
import NoticesPage    from './pages/website/NoticesPage';
import FacilitiesPage from './pages/website/FacilitiesPage';
import {
  AlumniPage,
  DownloadsPage,
  CalendarPage,
  CareersPage,
  ContactPage,
} from './pages/website/MoreCampusPages';

const FullPageSpinner = () => (
  <div style={{ minHeight:'100vh', background:'#050810', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1rem' }}>
    <div className="spinner spinner-lg" />
    <p style={{ color:'#475569', fontSize:'0.8rem', fontFamily:"'JetBrains Mono', monospace" }}>Loading...</p>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user) {
    const loginPath = roles?.length === 1 ? `/portal/${roles[0]}/login` : '/portal/login';
    return <Navigate to={loginPath} replace />;
  }
  if (roles && !roles.includes(user.role)) return <Navigate to={`/portal/${user.role}/dashboard`} replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (user)    return <Navigate to={`/portal/${user.role}/dashboard`} replace />;
  return children;
};

const LegacyPortalRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/portal${location.pathname}${location.search}`} replace />;
};

function AppRoutes() {
  return (
    <WebsiteProvider>
      <Routes>
        {/* Public School Website */}
        <Route path="/"                 element={<HomePage />} />
        <Route path="/about"            element={<AboutPage />} />
        <Route path="/academics"        element={<AcademicsPage />} />
        <Route path="/faculty"          element={<FacultyPage />} />
        <Route path="/activities"       element={<ActivitiesPage />} />
        <Route path="/activities/:slug" element={<ActivitiesPage />} />
        <Route path="/gallery"          element={<GalleryPage />} />
        <Route path="/admissions"       element={<AdmissionsPage />} />
        <Route path="/notices"          element={<NoticesPage />} />
        <Route path="/facilities"       element={<FacilitiesPage />} />
        <Route path="/facilities/:slug" element={<FacilitiesPage />} />
        <Route path="/alumni"           element={<AlumniPage />} />
        <Route path="/downloads"        element={<DownloadsPage />} />
        <Route path="/calendar"         element={<CalendarPage />} />
        <Route path="/careers"          element={<CareersPage />} />
        <Route path="/contact"          element={<ContactPage />} />

        {/* Management Portal — Separate Login Portals + Shared Setup/Reset */}
        <Route path="/portal/login"          element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/portal/admin/login"    element={<PublicRoute><LoginPage portalRole="admin" /></PublicRoute>} />
        <Route path="/portal/teacher/login"  element={<PublicRoute><LoginPage portalRole="teacher" /></PublicRoute>} />
        <Route path="/portal/staff/login"    element={<PublicRoute><LoginPage portalRole="staff" /></PublicRoute>} />
        <Route path="/portal/student/login"  element={<PublicRoute><LoginPage portalRole="student" /></PublicRoute>} />
        <Route path="/portal/setup"          element={<PublicRoute><SetupAdminPage /></PublicRoute>} />
        <Route path="/portal/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
        <Route path="/portal/admin/*"        element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>} />
        <Route path="/portal/teacher/*"      element={<ProtectedRoute roles={['teacher']}><TeacherLayout /></ProtectedRoute>} />
        <Route path="/portal/staff/*"        element={<ProtectedRoute roles={['staff']}><StaffLayout /></ProtectedRoute>} />
        <Route path="/portal/student/*"      element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>} />

        {/* Backward-compatible Portal Redirects */}
        <Route path="/login"            element={<Navigate to="/portal/login" replace />} />
        <Route path="/admin/*"          element={<LegacyPortalRedirect />} />
        <Route path="/teacher/*"        element={<LegacyPortalRedirect />} />
        <Route path="/staff/*"          element={<LegacyPortalRedirect />} />
        <Route path="/student/*"        element={<LegacyPortalRedirect />} />

        <Route path="*"                element={<Navigate to="/" replace />} />
      </Routes>
    </WebsiteProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0d1529', color: '#e2e8f0',
              border: '1px solid rgba(0,229,255,0.15)',
              borderRadius: '0.5rem', fontSize: '0.875rem',
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 4px 24px rgba(0,0,0,0.45)',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#0d1529' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#0d1529' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
