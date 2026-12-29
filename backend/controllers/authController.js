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
    const adminExists = await User.exists({ role: 'admin' });
    res.json({ success: true, needsSetup: !adminExists });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/setup-admin (only available when zero admin accounts exist)
exports.setupFirstAdmin = async (req, res, next) => {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) {
      return res.status(403).json({
        success: false,
        message: 'Initial administrator setup is already complete.',
      });
    }

    const { name, email, loginId, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and strong password are required',
      });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Administrator password must be at least 8 characters long',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedLoginId = loginId ? String(loginId).trim().toUpperCase() : 'ADM001';

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { loginId: normalizedLoginId }],
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email or Login ID already in use' });
    }

    const admin = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      loginId: normalizedLoginId,
      password,
      role: 'admin',
      isActive: true,
    });

    sendToken(admin, 201, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login (supports email OR loginId)
exports.login = async (req, res, next) => {
  try {
    const { email, identifier, password } = req.body || {};
    const rawId = typeof identifier === 'string' && identifier.trim() ? identifier : email;
    if (typeof rawId !== 'string' || typeof password !== 'string' || !rawId.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email/Login ID and password required' });
    }

    const trimmed = rawId.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmed.toLowerCase() },
        { loginId: trimmed.toUpperCase() },
      ],
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated. Contact the School Administrator.' });
    }

    user.lastLogin = new Date();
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
    await user.save();
    res.json({ success: true, message: 'Password updated cleanly' });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/forgot-password (generates hashed 15-min token; never leaks existence or raw token in public response)
exports.forgotPassword = async (req, res, next) => {
  try {
    const { identifier, email } = req.body || {};
    const rawId = String(identifier || email || '').trim();
    if (!rawId) {
      return res.status(400).json({ success: false, message: 'Email or Login ID is required' });
    }
    const user = await User.findOne({
      $or: [{ email: rawId.toLowerCase() }, { loginId: rawId.toUpperCase() }],
    });
    if (user && user.isActive) {
      user.createPasswordResetToken();
      await user.save({ validateBeforeSave: false });
    }
    res.json({
      success: true,
      message: 'If an active account matches those details, a password reset request has been recorded. Contact your School Administrator for verified password reset assistance.',
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/reset-password
exports.resetPasswordWithToken = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ success: false, message: 'Valid reset token and new password (min 8 chars) required' });
    }
    const tokenHash = crypto.createHash('sha256').update(String(token).trim()).digest('hex');
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or expired' });
    }
    user.password = String(newPassword);
    user.mustChangePassword = false;
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    res.json({ success: true, message: 'Password reset successful. Please sign in with your new password.' });
  } catch (err) {
    next(err);
  }
};
