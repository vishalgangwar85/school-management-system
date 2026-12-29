// ═══════════════════════════════════════════════
// pages/admin/AdminLayout.jsx
// ═══════════════════════════════════════════════
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import WebsiteManagementPage from './WebsiteManagementPage';
import TimetablePage         from './TimetablePage';
import AccountManagementPage from './AccountManagementPage';
import AcademicErpPage       from './AcademicErpPage';
import Sidebar from '../../components/shared/Sidebar';
import AdminDashboard from './AdminDashboard';
import StudentsPage   from './StudentsPage';
import TeachersPage   from './TeachersPage';
import ClassesPage    from './ClassesPage';
import AttendancePage from './AttendancePage';
import FeesPage       from './FeesPage';
import AnalyticsPage  from './AnalyticsPage';

export default function AdminLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index             element={<AdminDashboard />} />
            <Route path="dashboard"  element={<AdminDashboard />} />
            <Route path="accounts"   element={<AccountManagementPage />} />
            <Route path="students"   element={<StudentsPage />}   />
            <Route path="teachers"   element={<TeachersPage />}   />
            <Route path="classes"    element={<ClassesPage />}    />
            <Route path="academics"  element={<AcademicErpPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="fees"       element={<FeesPage />}       />
            <Route path="analytics"  element={<AnalyticsPage />}  />
            <Route path="timetable"  element={<TimetablePage />}  />
            <Route path="website"    element={<WebsiteManagementPage />} />
            <Route path="*"          element={<Navigate to="/portal/admin/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
