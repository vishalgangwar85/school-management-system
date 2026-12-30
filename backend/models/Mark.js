const mongoose = require('mongoose');

const computeGrade = (obtainedMarks, maxMarks) => {
  if (!maxMarks || maxMarks <= 0) return 'F';
  const p = (obtainedMarks / maxMarks) * 100;
  if      (p >= 90) return 'A+';
  else if (p >= 80) return 'A';
  else if (p >= 70) return 'B+';
  else if (p >= 60) return 'B';
  else if (p >= 50) return 'C';
  else if (p >= 40) return 'D';
  return 'F';
};

const MarkSchema = new mongoose.Schema({
  student:       { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  class:         { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  teacher:       { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  exam:          { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  subject:       { type: String, required: true, trim: true },
  examType:      { type: String, enum: ['Unit Test', 'Half-Yearly', 'Annual', 'Mid Term', 'Final Term', 'Assignment', 'Quiz', 'Practical'], default: 'Unit Test' },
  maxMarks:      { type: Number, required: true, default: 100, min: 1 },
  obtainedMarks: { type: Number, required: true, min: 0 },
  grade:         String,
  remarks:       String,
  examDate:      { type: Date, default: Date.now },
  term:          { type: String, enum: ['Term 1', 'Term 2', 'Term 3', 'Annual'], default: 'Term 1' },
  academicYear:  { type: String, default: () => { const y = new Date().getFullYear(); return `${y}-${y + 1}`; } },
}, { timestamps: true });

MarkSchema.pre('save', function(next) {
  this.grade = computeGrade(this.obtainedMarks, this.maxMarks);
  next();
});

MarkSchema.pre('insertMany', function(next, docs) {
  if (Array.isArray(docs)) {
    for (const doc of docs) {
      doc.grade = computeGrade(doc.obtainedMarks, doc.maxMarks || 100);
    }
  }
  next();
});

module.exports = mongoose.model('Mark', MarkSchema);
