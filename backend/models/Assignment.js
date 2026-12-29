const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  title:         { type: String, required: true, trim: true },
  description:   { type: String, default: '' },
  class:         { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  teacher:       { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  subject:       { type: String, required: true, trim: true },
  dueDate:       { type: Date, required: true },
  attachmentUrl: { type: String, default: '' },
  maxMarks:      { type: Number, default: 20, min: 1 },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', AssignmentSchema);
