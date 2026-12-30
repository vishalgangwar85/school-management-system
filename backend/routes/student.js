const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard, getMyAttendance, getMyMarks, getMyFees,
  getMyAssignments, getMyNotices, getMyTimetable,
  getMySyllabus, getMyCalendar, getMyExams, getMyResults,
  getMyDownloads, getMyLeaves, submitLeave,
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
router.get('/calendar',    getMyCalendar);
router.get('/exams',       getMyExams);
router.get('/results',     getMyResults);
router.get('/downloads',   getMyDownloads);
router.route('/leaves').get(getMyLeaves).post(submitLeave);

module.exports = router;
