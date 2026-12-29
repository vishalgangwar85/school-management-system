const mongoose = require('mongoose');

const DownloadSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  category:     { type: String, enum: ['Admission Form', 'Circular', 'Syllabus', 'Calendar', 'Prospectus', 'Holiday List', 'Guidelines', 'Other'], default: 'Circular' },
  description:  { type: String, default: '' },
  fileUrl:      { type: String, required: true, trim: true },
  fileName:     { type: String, default: '' },
  fileSize:     { type: String, default: '' },
  academicYear: { type: String, default: '' },
  isPublished:  { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Download', DownloadSchema);
