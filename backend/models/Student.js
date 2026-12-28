const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  rollNumber:  { type: String, required: true, unique: true, uppercase: true, trim: true },
  grade:       { type: String, required: true, trim: true },
  section:     { type: String, required: true, uppercase: true, trim: true },
  class:       { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  phone:       String,
  dateOfBirth: Date,
  gender:      { type: String, enum: ['Male', 'Female', 'Other'] },
  address:     String,
  parentName:  String,
  parentPhone: String,
  parentEmail: String,
  admissionDate: { type: Date, default: Date.now },
  feeStatus:   { type: String, enum: ['paid', 'pending', 'partial'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
