const crypto  = require('crypto');
const User    = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Staff   = require('../models/Staff');

const sendToken = (user, status, res) => {
  const token = user.getSignedJwtToken();
  res.status(status).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      loginId: user.loginId || null,
      role: user.role,
      avatar: user.avatar,
      mustChangePassword: Boolean(user.mustChangePassword),
    },
  });
};

// GET /api/auth/setup-status
exports.getSetupStatus = async (req, res, next) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    res.json({
      success: true,
      needsInitialAdmin: adminCount === 0,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/setup-admin (only usable while 0 admin users exist in DB)
exports.setupInitialAdmin = async (req, res, next) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: 'Initial administrator setup is already complete. Please sign in or contact an existing admin.',
      });
    }

    const { name, email, loginId, password } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already in use' });
    }

    const payload = {
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'admin',
      isActive: true,
      lastLogin: new Date(),
    };
    if (typeof loginId === 'string' && loginId.trim()) {
      payload.loginId = loginId.trim().toUpperCase();
    }

    const admin = await User.create(payload);
    sendToken(admin, 201, res);
  } catch (err) {
    next(err);
  }
};

const ROLE_LABELS = {
  admin: 'Admin',
  teacher: 'Teacher',
  staff: 'Faculty & Staff',
  student: 'Student',
};

// POST /api/auth/login or /api/auth/:role/login (accepts email or loginId)
exports.login = async (req, res, next) => {
  try {
    const { email, identifier, password, expectedRole } = req.body || {};
    const requestedRoleRaw = req.params.role || expectedRole;
    const normalizedExpectedRole = typeof requestedRoleRaw === 'string' && requestedRoleRaw.trim()
      ? requestedRoleRaw.trim().toLowerCase()
      : null;

    if (normalizedExpectedRole && !ROLE_LABELS[normalizedExpectedRole]) {
      return res.status(400).json({ success: false, message: 'Invalid login portal role' });
    }

    const rawId = typeof identifier === 'string' && identifier.trim() ? identifier : email;

    if (typeof rawId !== 'string' || typeof password !== 'string' || !rawId.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email / Login ID and password are required' });
    }

    const clean = rawId.trim();
    const query = clean.includes('@')
      ? { email: clean.toLowerCase() }
      : { $or: [{ loginId: clean.toUpperCase() }, { email: clean.toLowerCase() }] };

    const user = await User.findOne(query).select('+password +failedLoginAttempts +lockUntil');
    if (!user) {
      const totalUsers = await User.countDocuments();
      if (totalUsers === 0) {
        return res.status(401).json({
          success: false,
          message: 'No user accounts exist yet. Complete First-Time Admin Setup at /portal/setup first.',
        });
      }
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      return res.status(429).json({
        success: false,
        message: 'Account temporarily locked due to failed login attempts. Try again later.',
      });
    }

    const matched = await user.matchPassword(password);
    if (!matched) {
      const nextAttempts = (user.failedLoginAttempts || 0) + 1;
      user.failedLoginAttempts = nextAttempts;
      if (nextAttempts >= 10) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save({ validateBeforeSave: false });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated. Contact administrator.' });
    }

    if (normalizedExpectedRole && user.role !== normalizedExpectedRole) {
      return res.status(403).json({
        success: false,
        message: `Access denied for the ${ROLE_LABELS[normalizedExpectedRole]} portal. Please sign in at the ${ROLE_LABELS[user.role] || user.role} login portal (/portal/${user.role}/login).`,
      });
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });
    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    let profile = null;
    if (user.role === 'student') {
      profile = await Student.findOne({ user: user._id }).populate('class');
    } else if (user.role === 'teacher') {
      profile = await Teacher.findOne({ user: user._id }).populate('assignedClasses');
    } else if (user.role === 'staff') {
      profile = await Staff.findOne({ user: user._id });
    }
    res.json({ success: true, user, profile });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Valid name is required' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name: name.trim() },
      { new: true, runValidators: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new passwords are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password incorrect' });
    }
    user.password = newPassword;
    user.mustChangePassword = false;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/reset-password
exports.resetPasswordWithToken = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body || {};
    if (typeof token !== 'string' || !token.trim() || typeof newPassword !== 'string') {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(token.trim()).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired' });
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    res.json({ success: true, message: 'Password has been reset cleanly. You may now sign in.' });
  } catch (err) {
    next(err);
  }
};
