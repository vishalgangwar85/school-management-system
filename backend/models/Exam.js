const mongoose = require('mongoose');

const ExamScheduleItemSchema = new mongoose.Schema({
  subject:   { type: String, required: true, trim: true },
  date:      { type: Date, required: true },
  startTime: { type: String, trim: true, default: '09:00 AM' },
  endTime:   { type: String, trim: true, default: '12:00 PM' },
  maxMarks:  { type: Number, default: 100, min: 1 },
  passMarks: { type: Number, default: 33, min: 0 },
  room:      { type: String, trim: true, default: '' },
});

const ExamSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  examType:     { type: String, enum: ['Unit Test', 'Half-Yearly', 'Annual', 'Mid Term', 'Final Term', 'Quiz', 'Practical'], default: 'Unit Test' },
  term:         { type: String, enum: ['Term 1', 'Term 2', 'Term 3', 'Annual'], default: 'Term 1' },
  academicYear: { type: String, trim: true, default: '' },
  class:        { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  startDate:    Date,
  endDate:      Date,
  isPublished:  { type: Boolean, default: false },
  schedules:    { type: [ExamScheduleItemSchema], default: [] },
  instructions: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Exam', ExamSchema);
