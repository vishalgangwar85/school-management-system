import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/shared/Sidebar';
import {
  StaffDashboard,
  StaffNotices,
  StaffCalendar,
  StaffLeaves,
  StaffProfile,
} from './StaffPortalPages';

export default function StaffLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index            element={<StaffDashboard />} />
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="notices"   element={<StaffNotices />} />
            <Route path="calendar"  element={<StaffCalendar />} />
            <Route path="leaves"    element={<StaffLeaves />} />
            <Route path="profile"   element={<StaffProfile />} />
            <Route path="*"         element={<Navigate to="/portal/staff/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
