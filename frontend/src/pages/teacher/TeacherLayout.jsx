import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar           from '../../components/shared/Sidebar';
import TeacherDashboard  from './TeacherDashboard';
import TeacherStudents   from './TeacherStudents';
import TeacherAttendance from './TeacherAttendance';
import TeacherMarks       from './TeacherMarks';
import TeacherAssignments from './TeacherAssignments';
import TeacherNotices     from './TeacherNotices';
import TeacherProfile     from './TeacherProfile';
import { TeacherSyllabus, TeacherExams, TeacherTimetable, TeacherCalendar, TeacherLeaves } from './TeacherErpPages';

export default function TeacherLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index               element={<TeacherDashboard />}   />
            <Route path="dashboard"    element={<TeacherDashboard />}   />
            <Route path="students"     element={<TeacherStudents />}    />
            <Route path="attendance"   element={<TeacherAttendance />}  />
            <Route path="marks"        element={<TeacherMarks />}       />
            <Route path="exams"        element={<TeacherExams />}       />
            <Route path="syllabus"     element={<TeacherSyllabus />}    />
            <Route path="assignments"  element={<TeacherAssignments />} />
            <Route path="timetable"    element={<TeacherTimetable />}   />
            <Route path="calendar"     element={<TeacherCalendar />}    />
            <Route path="leaves"       element={<TeacherLeaves />}      />
            <Route path="notices"      element={<TeacherNotices />}     />
            <Route path="profile"      element={<TeacherProfile />}     />
            <Route path="*"            element={<Navigate to="/portal/teacher/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
