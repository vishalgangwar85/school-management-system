const mongoose = require('mongoose');

const CALENDAR_TYPES = [
  'Academic',
  'Session Start',
  'Session End',
  'Examination',
  'Unit Test',
  'Half-Yearly Exam',
  'Annual Exam',
  'Holiday',
  'National Holiday',
  'Event',
  'PTM',
  'Admission',
  'Result Declaration',
  'Sports Day',
  'Cultural Program',
  'Activity',
];

const SchoolCalendarSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  date:        { type: Date, required: true },
  endDate:     { type: Date },
  type:        { type: String, enum: CALENDAR_TYPES, default: 'Academic' },
  description: { type: String, default: '' },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

SchoolCalendarSchema.statics.TYPES = CALENDAR_TYPES;

module.exports = mongoose.model('SchoolCalendar', SchoolCalendarSchema);
