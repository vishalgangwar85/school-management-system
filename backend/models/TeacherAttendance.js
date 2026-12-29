const mongoose = require('mongoose');

const TeacherAttendanceSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  staff:   { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  role:    { type: String, enum: ['teacher', 'staff'], required: true },
  date:    { type: Date, required: true },
  status:  { type: String, enum: ['present', 'absent', 'late', 'half_day', 'on_leave'], required: true },
  remarks: { type: String, default: '' },
}, { timestamps: true });

TeacherAttendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('TeacherAttendance', TeacherAttendanceSchema);
