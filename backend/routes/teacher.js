const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard, getMyStudents, markAttendance, getAttendance, uploadMarks, getClassMarks,
  getAssignments, createAssignment, deleteAssignment, getNotices,
  getSyllabus, updateChapterStatus, getExams, getTimetable, getCalendar,
  getPerformance, getMyAttendance, getMyLeaves, submitLeave,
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
router.get('/syllabus',      getSyllabus);
router.patch('/syllabus/:id/chapters/:chapterId', updateChapterStatus);
router.get('/exams',         getExams);
router.get('/timetable',     getTimetable);
router.get('/calendar',      getCalendar);
router.get('/performance',   getPerformance);
router.get('/my-attendance', getMyAttendance);
router.route('/leaves').get(getMyLeaves).post(submitLeave);

module.exports = router;
