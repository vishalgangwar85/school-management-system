const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard, getMyStudents, markAttendance, getAttendance, uploadMarks, getClassMarks,
  getAssignments, createAssignment, deleteAssignment, getNotices,
  getMyTimetable, getCalendar, getMySyllabus, updateSyllabusProgress, getExams,
  getLeaves, applyLeave, reviewStudentLeave,
} = require('../controllers/teacherController');

router.use(protect, authorize('teacher', 'admin'));

router.get('/dashboard',     getDashboard);
router.get('/students',      getMyStudents);
router.post('/attendance',   markAttendance);
router.get('/attendance',    getAttendance);
router.post('/marks',        uploadMarks);
router.get('/marks',         getClassMarks);
router.route('/assignments').get(getAssignments).post(createAssignment);
router.delete('/assignments/:id', deleteAssignment);
router.get('/notices',       getNotices);
router.get('/timetable',     getMyTimetable);
router.get('/calendar',      getCalendar);
router.get('/syllabus',      getMySyllabus);
router.patch('/syllabus/:id/progress', updateSyllabusProgress);
router.get('/exams',         getExams);
router.route('/leaves').get(getLeaves).post(applyLeave);
router.patch('/leaves/:id',  reviewStudentLeave);

module.exports = router;
