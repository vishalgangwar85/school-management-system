const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboard, getMyAttendance, getMyMarks, getMyFees } = require('../controllers/studentController');

router.use(protect, authorize('student', 'admin'));

router.get('/dashboard',  getDashboard);
router.get('/attendance', getMyAttendance);
router.get('/marks',      getMyMarks);
router.get('/fees',       getMyFees);

module.exports = router;
