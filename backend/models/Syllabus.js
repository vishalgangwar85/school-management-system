const mongoose = require('mongoose');

const SyllabusUnitSchema = new mongoose.Schema({
  unitNumber:         { type: Number, required: true, min: 1 },
  title:              { type: String, required: true, trim: true },
  topics:             { type: String, default: '' },
  learningObjectives: { type: String, default: '' },
  status:             { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
  completionPercent:  { type: Number, default: 0, min: 0, max: 100 },
  completedAt:        { type: Date },
}, { _id: true });

const SyllabusSchema = new mongoose.Schema({
  class:           { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subject:         { type: String, required: true, trim: true },
  teacher:         { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  academicSession: { type: String, trim: true, default: '' },
  title:           { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  documentUrl:     { type: String, default: '' },
  documentName:    { type: String, default: '' },
  units:           { type: [SyllabusUnitSchema], default: [] },
  isPublished:     { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Syllabus', SyllabusSchema);
