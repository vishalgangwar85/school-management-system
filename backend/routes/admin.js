const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard,
  getStudents, getStudent, createStudent, updateStudent, deleteStudent,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getClasses,  createClass,  updateClass,  deleteClass,
  getFees,     createFee,    updateFee
} = require('../controllers/adminController');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);

router.route('/students').get(getStudents).post(createStudent);
router.route('/students/:id').get(getStudent).put(updateStudent).delete(deleteStudent);

router.route('/teachers').get(getTeachers).post(createTeacher);
router.route('/teachers/:id').put(updateTeacher).delete(deleteTeacher);

router.route('/classes').get(getClasses).post(createClass);
router.route('/classes/:id').put(updateClass).delete(deleteClass);

router.route('/fees').get(getFees).post(createFee);
router.route('/fees/:id').put(updateFee);

module.exports = router;
