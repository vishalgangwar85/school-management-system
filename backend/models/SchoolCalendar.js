const mongoose = require('mongoose');

const CALENDAR_TYPES = [
  'School Opening',
  'School Closing',
  'Holiday',
  'National Holiday',
  'School Event',
  'Examination',
  'Unit Test',
  'Half-Yearly Exam',
  'Annual Exam',
  'PTM',
  'Admission Date',
  'Result Declaration',
  'Sports Day',
  'Cultural Program',
  'Activity',
  'Academic',
];

const SchoolCalendarSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  date:        { type: Date, required: true },
  endDate:     { type: Date },
  type:        { type: String, enum: CALENDAR_TYPES, default: 'Academic' },
  audience:    { type: String, enum: ['all', 'portal', 'teachers', 'students', 'staff'], default: 'all' },
  description: { type: String, default: '' },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

SchoolCalendarSchema.statics.TYPES = CALENDAR_TYPES;

module.exports = mongoose.model('SchoolCalendar', SchoolCalendarSchema);
