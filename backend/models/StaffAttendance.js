const mongoose = require('mongoose');

const StaffAttendanceSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:     { type: String, enum: ['teacher', 'staff', 'admin'], required: true },
  date:     { type: Date, required: true },
  status:   { type: String, enum: ['present', 'absent', 'late', 'half_day', 'on_leave'], required: true },
  remarks:  { type: String, default: '' },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

StaffAttendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('StaffAttendance', StaffAttendanceSchema);
