const mongoose = require('mongoose');

const AdmissionEnquirySchema = new mongoose.Schema({
  referenceId:    { type: String, unique: true },
  formType:       { type: String, enum: ['enquiry', 'application'], default: 'enquiry' },
  studentName:    { type: String, required: true, trim: true },
  parentName:     { type: String, required: true, trim: true },
  email:          { type: String, required: true, lowercase: true, trim: true },
  phone:          { type: String, required: true, trim: true },
  applyingGrade:  { type: String, required: true, trim: true },
  academicYear:   { type: String, trim: true, default: '' },
  dateOfBirth:    { type: String, trim: true, default: '' },
  gender:         { type: String, trim: true, default: '' },
  previousSchool: { type: String, trim: true, default: '' },
  address:        { type: String, trim: true, default: '' },
  message:        { type: String, trim: true, default: '' },
  status:         { type: String, enum: ['new', 'contacted', 'scheduled', 'admitted', 'closed'], default: 'new' },
  adminNotes:     { type: String, default: '' },
}, { timestamps: true });

const { generateShortCode } = require('../utils/validators');

AdmissionEnquirySchema.pre('save', function(next) {
  if (!this.referenceId) {
    this.referenceId = `ADM-${new Date().getFullYear()}-${generateShortCode(4)}`;
  }
  next();
});

module.exports = mongoose.model('AdmissionEnquiry', AdmissionEnquirySchema);
