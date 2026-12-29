const mongoose = require('mongoose');

const FacultySchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  designation:   { type: String, required: true, trim: true },
  department:    { type: String, required: true, trim: true, default: 'General' },
  category:      { type: String, enum: ['leadership', 'teaching', 'administrative'], default: 'teaching' },
  qualification: { type: String, trim: true, default: '' },
  experience:    { type: String, trim: true, default: '' },
  bio:           { type: String, default: '' },
  photoUrl:      { type: String, default: '' },
  order:         { type: Number, default: 0 },
  isPublished:   { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Faculty', FacultySchema);
