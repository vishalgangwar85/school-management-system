const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const erp = require('../controllers/erpController');

router.use(protect, authorize('admin'));

// Unified Account Security & Directory
router.route('/users').get(erp.getUsers).post(erp.createAdminUser);
router.patch('/users/:id/status', erp.toggleUserStatus);
router.patch('/users/:id/reset-password', erp.resetUserPassword);

// Staff Management
router.route('/staff').get(erp.getStaff).post(erp.createStaff);
router.route('/staff/:id').put(erp.updateStaff).delete(erp.deleteStaff);

// CSV Import / Export
router.post('/import/:role', erp.importAccounts);
router.get('/export/:role',  erp.exportAccounts);

// Academic Sessions & Promotion
router.route('/sessions').get(erp.getSessions).post(erp.createSession);
router.post('/sessions/promote', erp.promoteStudents);
router.route('/sessions/:id').put(erp.updateSession).delete(erp.deleteSession);

// Syllabus Management
router.route('/syllabus').get(erp.getSyllabi).post(erp.createSyllabus);
router.route('/syllabus/:id').put(erp.updateSyllabus).delete(erp.deleteSyllabus);

// Examinations & Schedules
router.route('/exams').get(erp.getExams).post(erp.createExam);
router.route('/exams/:id').put(erp.updateExam).delete(erp.deleteExam);

// Attendance Reports, Teacher/Staff Attendance & Leaves
router.get('/attendance/monthly', erp.getMonthlyAttendanceReport);
router.route('/teacher-attendance').get(erp.getTeacherAttendance).post(erp.markTeacherAttendance);
router.get('/leaves', erp.getAllLeaves);
router.patch('/leaves/:id', erp.reviewLeave);

// Fee Structures & Bulk Generation
router.route('/fee-structures').get(erp.getFeeStructures).post(erp.createFeeStructure);
router.delete('/fee-structures/:id', erp.deleteFeeStructure);
router.post('/fees/generate', erp.generateClassFees);

module.exports = router;
