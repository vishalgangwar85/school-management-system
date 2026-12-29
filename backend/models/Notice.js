const mongoose = require('mongoose');

const NOTICE_CATEGORIES = [
  'School Notice',
  'Examination',
  'Holiday',
  'Event',
  'Admission',
  'Circular',
];

const NoticeSchema = new mongoose.Schema({
  title:          { type: String, required: true, trim: true },
  content:        { type: String, required: true },
  category:       { type: String, enum: NOTICE_CATEGORIES, default: 'School Notice' },
  audience:       { type: String, enum: ['all', 'students', 'teachers', 'parents'], default: 'all' },
  publishDate:    { type: Date, default: Date.now },
  expiryDate:     { type: Date },
  attachmentUrl:  { type: String, default: '' },
  attachmentName: { type: String, default: '' },
  isPinned:       { type: Boolean, default: false },
  isPublished:    { type: Boolean, default: true },
}, { timestamps: true });

NoticeSchema.statics.CATEGORIES = NOTICE_CATEGORIES;

module.exports = mongoose.model('Notice', NoticeSchema);
