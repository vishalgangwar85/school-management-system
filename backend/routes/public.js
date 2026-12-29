const express   = require('express');
const rateLimit = require('express-rate-limit');
const router    = express.Router();
const {
  getHomeData,
  getSchoolInfo,
  getBanners,
  getFaculty,
  getActivities,
  getEvents,
  getGallery,
  getNotices,
  getDownloads,
  getCalendar,
  submitAdmissionEnquiry,
  submitContactEnquiry,
} = require('../controllers/publicController');

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions. Please try again in a few minutes.' },
});

router.get('/home',        getHomeData);
router.get('/school-info', getSchoolInfo);
router.get('/banners',     getBanners);
router.get('/faculty',     getFaculty);
router.get('/activities',  getActivities);
router.get('/events',      getEvents);
router.get('/gallery',     getGallery);
router.get('/notices',     getNotices);
router.get('/downloads',   getDownloads);
router.get('/calendar',    getCalendar);

router.post('/admissions', enquiryLimiter, submitAdmissionEnquiry);
router.post('/contact',    enquiryLimiter, submitContactEnquiry);

module.exports = router;
