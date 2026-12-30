const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  grade:           { type: String, required: true, trim: true },
  section:         { type: String, required: true, uppercase: true, trim: true },
  subject:         String,
  teacher:         { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  classTeacher:    { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  academicSession: { type: String, trim: true, default: '' },
  room:            String,
  isActive:        { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Class', ClassSchema);
