import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar           from '../../components/shared/Sidebar';
import StudentDashboard  from './StudentDashboard';
import StudentAttendance from './StudentAttendance';
import StudentMarks      from './StudentMarks';
import StudentFees       from './StudentFees';
import StudentProfile    from './StudentProfile';

export default function StudentLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index             element={<StudentDashboard />}  />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="marks"      element={<StudentMarks />}      />
            <Route path="fees"       element={<StudentFees />}       />
            <Route path="profile"    element={<StudentProfile />}    />
            <Route path="*"          element={<Navigate to="/student" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
