const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role:        { type: String, enum: ['teacher', 'staff', 'student'], required: true },
  leaveType:   { type: String, enum: ['Sick', 'Casual', 'Personal', 'Academic', 'Emergency', 'Other'], default: 'Personal' },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date, required: true },
  reason:      { type: String, required: true, trim: true },
  status:      { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('LeaveRequest', LeaveRequestSchema);
