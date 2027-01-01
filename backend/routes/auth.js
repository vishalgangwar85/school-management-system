const express   = require('express');
const rateLimit = require('express-rate-limit');
const router    = express.Router();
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

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
});

const sensitiveAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

router.get('/setup-status',    getSetupStatus);
router.post('/setup-admin',    sensitiveAuthLimiter, setupInitialAdmin);
router.post('/login',          loginLimiter, login);
router.post('/:role(admin|teacher|staff|student)/login', loginLimiter, login);
router.post('/reset-password', sensitiveAuthLimiter, resetPasswordWithToken);
router.get('/me',              protect, getMe);
router.put('/profile',         protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;
