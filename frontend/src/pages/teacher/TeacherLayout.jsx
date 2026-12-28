import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar           from '../../components/shared/Sidebar';
import TeacherDashboard  from './TeacherDashboard';
import TeacherStudents   from './TeacherStudents';
import TeacherAttendance from './TeacherAttendance';
import TeacherMarks      from './TeacherMarks';

export default function TeacherLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index             element={<TeacherDashboard />}  />
            <Route path="students"   element={<TeacherStudents />}   />
            <Route path="attendance" element={<TeacherAttendance />} />
            <Route path="marks"      element={<TeacherMarks />}      />
            <Route path="*"          element={<Navigate to="/teacher" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
