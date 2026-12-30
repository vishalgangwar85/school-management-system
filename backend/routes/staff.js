const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard,
  getNotices,
  getCalendar,
  getSyllabus,
  getMyAttendance,
  getMyLeaves,
  submitLeave,
  getModuleStudents,
  getModuleFees,
  getModuleDownloads,
} = require('../controllers/staffController');

router.use(protect, authorize('staff', 'admin'));

router.get('/dashboard',     getDashboard);
router.get('/notices',       getNotices);
router.get('/calendar',      getCalendar);
router.get('/syllabus',      getSyllabus);
router.get('/my-attendance', getMyAttendance);
router.route('/leaves').get(getMyLeaves).post(submitLeave);
router.get('/students',      getModuleStudents);
router.get('/fees',          getModuleFees);
router.get('/downloads',     getModuleDownloads);

module.exports = router;
