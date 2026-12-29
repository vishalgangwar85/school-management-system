const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getDashboard, getNotices, getCalendar, getMyLeaves, applyLeave } = require('../controllers/staffController');

router.use(protect, authorize('staff', 'admin'));

router.get('/dashboard', getDashboard);
router.get('/notices',   getNotices);
router.get('/calendar',  getCalendar);
router.route('/leaves').get(getMyLeaves).post(applyLeave);

module.exports = router;
