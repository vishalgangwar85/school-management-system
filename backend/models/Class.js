const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  grade:    { type: String, required: true },
  section:  { type: String, required: true, uppercase: true },
  subject:  String,
  teacher:  { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  room:     String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Class', ClassSchema);
