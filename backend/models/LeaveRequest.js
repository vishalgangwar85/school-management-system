const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
  applicant:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:        { type: String, enum: ['student', 'teacher', 'staff'], required: true },
  student:     { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  class:       { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  leaveType:   { type: String, enum: ['Sick', 'Casual', 'Family', 'Medical', 'Academic', 'Other'], default: 'Casual' },
  fromDate:    { type: Date, required: true },
  toDate:      { type: Date, required: true },
  reason:      { type: String, required: true, trim: true },
  status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('LeaveRequest', LeaveRequestSchema);
