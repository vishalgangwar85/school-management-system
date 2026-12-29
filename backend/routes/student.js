const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard, getMyAttendance, getMyMarks, getMyFees,
  getMyAssignments, getMyNotices, getMyTimetable,
  getMySyllabus, getMyExams, getCalendar, getMyLeaves, applyLeave,
} = require('../controllers/studentController');

router.use(protect, authorize('student', 'admin'));

router.get('/dashboard',   getDashboard);
router.get('/attendance',  getMyAttendance);
router.get('/marks',       getMyMarks);
router.get('/fees',        getMyFees);
router.get('/assignments', getMyAssignments);
router.get('/notices',     getMyNotices);
router.get('/timetable',   getMyTimetable);
router.get('/syllabus',    getMySyllabus);
router.get('/exams',       getMyExams);
router.get('/calendar',    getCalendar);
router.route('/leaves').get(getMyLeaves).post(applyLeave);

module.exports = router;
