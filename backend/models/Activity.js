const mongoose = require('mongoose');

const ACTIVITY_CATEGORIES = [
  'Annual Function',
  'Sports Day',
  'Independence Day',
  'Republic Day',
  'Science Exhibition',
  'Cultural Activities',
  'Art and Craft',
  'Dance and Music',
  'Yoga',
  'Educational Trips',
  'Competitions',
  'Celebrations',
  'Student Achievements',
];

const ActivitySchema = new mongoose.Schema({
  title:         { type: String, required: true, trim: true },
  slug:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  category:      { type: String, enum: ACTIVITY_CATEGORIES, required: true },
  summary:       { type: String, trim: true, default: '' },
  description:   { type: String, required: true },
  eventDate:     { type: Date, default: Date.now },
  coverImageUrl: { type: String, default: '' },
  galleryImages: { type: [String], default: [] },
  videoUrl:      { type: String, default: '' },
  highlights:    { type: [String], default: [] },
  isFeatured:    { type: Boolean, default: false },
  isPublished:   { type: Boolean, default: true },
}, { timestamps: true });

ActivitySchema.statics.CATEGORIES = ACTIVITY_CATEGORIES;

module.exports = mongoose.model('Activity', ActivitySchema);
