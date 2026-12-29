const mongoose = require('mongoose');

const SchoolCalendarSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  date:        { type: Date, required: true },
  endDate:     { type: Date },
  type:        { type: String, enum: ['Academic', 'Examination', 'Holiday', 'Event', 'PTM', 'Activity'], default: 'Academic' },
  description: { type: String, default: '' },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('SchoolCalendar', SchoolCalendarSchema);
