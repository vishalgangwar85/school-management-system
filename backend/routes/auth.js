const express = require('express');
const router  = express.Router();
const {
  getSetupStatus,
  setupFirstAdmin,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPasswordWithToken,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.get('/setup-status',    getSetupStatus);
router.post('/setup-admin',    setupFirstAdmin);
router.post('/login',          login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password',  resetPasswordWithToken);
router.get('/me',              protect, getMe);
router.put('/profile',         protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
