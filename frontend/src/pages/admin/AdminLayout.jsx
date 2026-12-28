// ═══════════════════════════════════════════════
// pages/admin/AdminLayout.jsx
// ═══════════════════════════════════════════════
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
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
            <Route path="students"   element={<StudentsPage />}   />
            <Route path="teachers"   element={<TeachersPage />}   />
            <Route path="classes"    element={<ClassesPage />}    />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="fees"       element={<FeesPage />}       />
            <Route path="analytics"  element={<AnalyticsPage />}  />
            <Route path="*"          element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
