const mongoose = require('mongoose');

const ContactEnquirySchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, lowercase: true, trim: true },
  phone:      { type: String, trim: true, default: '' },
  subject:    { type: String, trim: true, default: 'General Enquiry' },
  message:    { type: String, required: true, trim: true },
  status:     { type: String, enum: ['new', 'in_progress', 'resolved'], default: 'new' },
  adminNotes: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('ContactEnquiry', ContactEnquirySchema);
