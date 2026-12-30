const mongoose = require('mongoose');

const SyllabusChapterSchema = new mongoose.Schema({
  chapterNumber:      { type: Number, required: true, min: 1 },
  unitName:           { type: String, trim: true, default: '' },
  title:              { type: String, required: true, trim: true },
  learningObjectives: { type: [String], default: [] },
  topics:             { type: [String], default: [] },
  status:             { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
  completedAt:        Date,
});

const SyllabusSchema = new mongoose.Schema({
  class:           { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  grade:           { type: String, trim: true, default: '' },
  subject:         { type: String, required: true, trim: true },
  teacher:         { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  academicSession: { type: String, trim: true, default: '' },
  title:           { type: String, required: true, trim: true },
  description:     { type: String, default: '' },
  documentUrl:     { type: String, default: '' },
  chapters:        { type: [SyllabusChapterSchema], default: [] },
  isPublished:     { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Syllabus', SyllabusSchema);
