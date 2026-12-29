const mongoose = require('mongoose');

const AcademicSessionSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date, required: true },
  isCurrent:   { type: Boolean, default: false },
  status:      { type: String, enum: ['upcoming', 'active', 'completed'], default: 'upcoming' },
  description: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('AcademicSession', AcademicSessionSchema);
