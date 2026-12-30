import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/shared/Sidebar';
import StaffDashboard from './StaffDashboard';
import StaffWorkspacePage from './StaffWorkspacePage';

export default function StaffLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index element={<StaffDashboard />} />
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="modules" element={<StaffWorkspacePage mode="modules" />} />
            <Route path="calendar" element={<StaffWorkspacePage mode="calendar" />} />
            <Route path="notices" element={<StaffWorkspacePage mode="notices" />} />
            <Route path="profile" element={<StaffWorkspacePage mode="profile" />} />
            <Route path="*" element={<Navigate to="/portal/staff/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
