const mongoose = require('mongoose');

const TimetableSchema = new mongoose.Schema({
  class:     { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  dayOfWeek: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], required: true },
  periods:   [{
    periodNumber: { type: Number, required: true },
    time:         { type: String, required: true, trim: true },
    subject:      { type: String, required: true, trim: true },
    teacherName:  { type: String, trim: true, default: '' },
    room:         { type: String, trim: true, default: '' },
  }],
}, { timestamps: true });

TimetableSchema.index({ class: 1, dayOfWeek: 1 }, { unique: true });

module.exports = mongoose.model('Timetable', TimetableSchema);
