const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getSessions, createSession, updateSession, deleteSession, promoteStudents,
  getSyllabi, createSyllabus, updateSyllabus, deleteSyllabus,
  getExams, createExam, updateExam, publishExam, deleteExam,
  getStaffAttendance, markStaffAttendance,
  getLeaves, reviewLeave,
  getFeeStructures, createFeeStructure, deleteFeeStructure,
  getAttendanceReport,
} = require('../controllers/academicController');

router.use(protect, authorize('admin'));

router.route('/sessions').get(getSessions).post(createSession);
router.route('/sessions/:id').put(updateSession).delete(deleteSession);
router.post('/promote', promoteStudents);

router.route('/syllabus').get(getSyllabi).post(createSyllabus);
router.route('/syllabus/:id').put(updateSyllabus).delete(deleteSyllabus);

router.route('/exams').get(getExams).post(createExam);
router.route('/exams/:id').put(updateExam).delete(deleteExam);
router.patch('/exams/:id/publish', publishExam);

router.route('/staff-attendance').get(getStaffAttendance).post(markStaffAttendance);
router.get('/attendance-report', getAttendanceReport);

router.get('/leaves', getLeaves);
router.patch('/leaves/:id', reviewLeave);

router.route('/fee-structures').get(getFeeStructures).post(createFeeStructure);
router.delete('/fee-structures/:id', deleteFeeStructure);

module.exports = router;
