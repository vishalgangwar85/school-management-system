const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboard, getMyStudents, markAttendance, getAttendance, uploadMarks, getClassMarks } = require('../controllers/teacherController');

router.use(protect, authorize('teacher', 'admin'));

router.get('/dashboard',     getDashboard);
router.get('/students',      getMyStudents);
router.post('/attendance',   markAttendance);
router.get('/attendance',    getAttendance);
router.post('/marks',        uploadMarks);
router.get('/marks',         getClassMarks);

module.exports = router;
