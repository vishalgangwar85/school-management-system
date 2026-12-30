const express = require('express');
const router  = express.Router();
const {
  getSetupStatus,
  setupInitialAdmin,
  login,
  getMe,
  updateProfile,
  changePassword,
  resetPasswordWithToken,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.get('/setup-status',    getSetupStatus);
router.post('/setup-admin',    setupInitialAdmin);
router.post('/login',          login);
router.post('/:role(admin|teacher|staff|student)/login', login);
router.post('/reset-password', resetPasswordWithToken);
router.get('/me',              protect, getMe);
router.put('/profile',         protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
