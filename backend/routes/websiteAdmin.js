const express = require('express');
const multer  = require('multer');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/websiteAdminController');

const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Keep below Vercel 4.5 MB request body limit
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) return cb(null, true);
    const err = new Error('Only JPEG, PNG, WebP, GIF images and PDF files up to 4 MB are allowed');
    err.statusCode = 400;
    return cb(err);
  },
});

router.use(protect, authorize('admin'));

router.post('/upload', (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File exceeds 4 MB Vercel upload limit' });
      }
      return res.status(err.statusCode || 400).json({ success: false, message: err.message });
    }
    next();
  });
}, ctrl.uploadMedia);

router.post('/delete-blob', ctrl.deleteBlobByUrl);

router.route('/school-info').get(ctrl.getSchoolInfo).put(ctrl.updateSchoolInfo);
router.route('/settings').get(ctrl.getWebsiteSettings).put(ctrl.updateWebsiteSettings);

router.route('/banners').get(ctrl.getBanners).post(ctrl.createBanner);
router.route('/banners/:id').put(ctrl.updateBanner).delete(ctrl.deleteBanner);

router.route('/faculty').get(ctrl.getFaculty).post(ctrl.createFaculty);
router.route('/faculty/:id').put(ctrl.updateFaculty).delete(ctrl.deleteFaculty);

router.route('/activities').get(ctrl.getActivities).post(ctrl.createActivity);
router.route('/activities/:id').put(ctrl.updateActivity).delete(ctrl.deleteActivity);

router.route('/events').get(ctrl.getEvents).post(ctrl.createEvent);
router.route('/events/:id').put(ctrl.updateEvent).delete(ctrl.deleteEvent);

router.get('/gallery', ctrl.getGallery);
router.post('/albums', ctrl.createAlbum);
router.delete('/albums/:id', ctrl.deleteAlbum);
router.post('/gallery', ctrl.createGalleryItem);
router.route('/gallery/:id').put(ctrl.updateGalleryItem).delete(ctrl.deleteGalleryItem);

router.route('/notices').get(ctrl.getNotices).post(ctrl.createNotice);
router.route('/notices/:id').put(ctrl.updateNotice).delete(ctrl.deleteNotice);

router.route('/downloads').get(ctrl.getDownloads).post(ctrl.createDownload);
router.route('/downloads/:id').put(ctrl.updateDownload).delete(ctrl.deleteDownload);

router.route('/calendar').get(ctrl.getCalendar).post(ctrl.createCalendarItem);
router.route('/calendar/:id').put(ctrl.updateCalendarItem).delete(ctrl.deleteCalendarItem);

router.get('/admissions', ctrl.getAdmissions);
router.route('/admissions/:id').patch(ctrl.updateAdmission).delete(ctrl.deleteAdmission);

router.get('/contacts', ctrl.getContacts);
router.route('/contacts/:id').patch(ctrl.updateContact).delete(ctrl.deleteContact);

router.route('/timetable').get(ctrl.getTimetables).post(ctrl.upsertTimetable);
router.delete('/timetable/:id', ctrl.deleteTimetable);

module.exports = router;
