const crypto   = require('crypto');
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

const UserSchema = new mongoose.Schema({
  name:                { type: String, required: true, trim: true },
  email:               { type: String, required: true, unique: true, lowercase: true, trim: true },
  loginId:             { type: String, unique: true, sparse: true, uppercase: true, trim: true },
  password:            { type: String, required: true, minlength: 8, select: false },
  role:                { type: String, enum: ['admin', 'teacher', 'staff', 'student'], default: 'student' },
  avatar:              { type: String, default: null },
  isActive:            { type: Boolean, default: true },
  mustChangePassword:  { type: Boolean, default: false },
  resetPasswordToken:  { type: String, select: false },
  resetPasswordExpire: { type: Date, select: false },
  failedLoginAttempts: { type: Number, default: 0, select: false },
  lockUntil:           { type: Date, select: false },
  tokenVersion:        { type: Number, default: 0 },
  lastLogin:           { type: Date },
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.matchPassword = async function(entered) {
  return await bcrypt.compare(entered, this.password);
};

UserSchema.methods.getSignedJwtToken = function() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not configured');
  }
  return jwt.sign(
    { id: this._id, role: this.role, tv: this.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

UserSchema.methods.createPasswordResetToken = function(ttlHours = 24) {
  const rawToken = crypto.randomBytes(24).toString('hex');
  this.resetPasswordToken  = crypto.createHash('sha256').update(rawToken).digest('hex');
  this.resetPasswordExpire = new Date(Date.now() + ttlHours * 60 * 60 * 1000);
  return rawToken;
};

module.exports = mongoose.model('User', UserSchema);
