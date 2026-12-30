const mongoose = require('mongoose');

const AcademicSessionSchema = new mongoose.Schema({
  name:      { type: String, required: true, unique: true, trim: true },
  startDate: { type: Date, required: true },
  endDate:   { type: Date, required: true },
  isCurrent: { type: Boolean, default: false },
  terms: [{
    name:      { type: String, required: true, trim: true },
    startDate: Date,
    endDate:   Date,
  }],
  notes:     { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('AcademicSession', AcademicSessionSchema);
