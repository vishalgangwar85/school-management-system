const mongoose = require('mongoose');

const ExamScheduleItemSchema = new mongoose.Schema({
  class:        { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subject:      { type: String, required: true, trim: true },
  examDate:     { type: Date, required: true },
  startTime:    { type: String, trim: true, default: '' },
  endTime:      { type: String, trim: true, default: '' },
  maxMarks:     { type: Number, default: 100, min: 1 },
  passingMarks: { type: Number, default: 33, min: 0 },
  room:         { type: String, trim: true, default: '' },
}, { _id: true });

const ExamSchema = new mongoose.Schema({
  title:           { type: String, required: true, trim: true },
  examType:        { type: String, enum: ['Unit Test', 'Half-Yearly', 'Mid Term', 'Final Term', 'Annual', 'Practical', 'Quiz'], default: 'Unit Test' },
  term:            { type: String, enum: ['Term 1', 'Term 2', 'Term 3', 'Annual'], default: 'Term 1' },
  academicSession: { type: String, trim: true, default: '' },
  startDate:       { type: Date, required: true },
  endDate:         { type: Date },
  description:     { type: String, default: '' },
  isPublished:     { type: Boolean, default: true },
  resultsPublished:{ type: Boolean, default: false },
  schedules:       { type: [ExamScheduleItemSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Exam', ExamSchema);
