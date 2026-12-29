import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar           from '../../components/shared/Sidebar';
import StudentDashboard  from './StudentDashboard';
import StudentAttendance from './StudentAttendance';
import StudentMarks      from './StudentMarks';
import StudentFees       from './StudentFees';
import StudentProfile     from './StudentProfile';
import StudentAssignments from './StudentAssignments';
import StudentNotices     from './StudentNotices';
import StudentTimetable   from './StudentTimetable';
import { StudentSyllabus, StudentExams, StudentCalendar, StudentLeaves } from './StudentErpPages';

export default function StudentLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="page-wrapper">
          <Routes>
            <Route index               element={<StudentDashboard />}   />
            <Route path="dashboard"    element={<StudentDashboard />}   />
            <Route path="attendance"   element={<StudentAttendance />}  />
            <Route path="marks"        element={<StudentMarks />}       />
            <Route path="exams"        element={<StudentExams />}       />
            <Route path="syllabus"     element={<StudentSyllabus />}    />
            <Route path="fees"         element={<StudentFees />}        />
            <Route path="assignments"  element={<StudentAssignments />} />
            <Route path="notices"      element={<StudentNotices />}     />
            <Route path="calendar"     element={<StudentCalendar />}    />
            <Route path="timetable"    element={<StudentTimetable />}   />
            <Route path="leaves"       element={<StudentLeaves />}      />
            <Route path="profile"      element={<StudentProfile />}     />
            <Route path="*"            element={<Navigate to="/portal/student/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
