const mongoose = require('mongoose');

const STAFF_MODULES = [
  'notices',
  'calendar',
  'syllabus',
  'students',
  'attendance',
  'fees',
  'website',
  'downloads',
];

const StaffSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeId:      { type: String, required: true, unique: true, uppercase: true, trim: true },
  designation:     { type: String, required: true, trim: true },
  department:      { type: String, trim: true, default: 'Administration' },
  staffCategory:   { type: String, enum: ['faculty', 'administrative', 'support'], default: 'administrative' },
  qualification:   { type: String, trim: true, default: '' },
  phone:           { type: String, trim: true, default: '' },
  address:         { type: String, trim: true, default: '' },
  dateOfJoining:   { type: Date, default: Date.now },
  assignedModules: { type: [String], enum: STAFF_MODULES, default: ['notices', 'calendar'] },
}, { timestamps: true });

StaffSchema.statics.MODULES = STAFF_MODULES;

module.exports = mongoose.model('Staff', StaffSchema);
