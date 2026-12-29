const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  eventDate:   { type: Date, required: true },
  endDate:     { type: Date },
  time:        { type: String, trim: true, default: '' },
  venue:       { type: String, trim: true, default: 'School Campus' },
  category:    { type: String, trim: true, default: 'Campus Event' },
  imageUrl:    { type: String, default: '' },
  videoUrl:    { type: String, default: '' },
  isUpcoming:  { type: Boolean, default: true },
  isPublished: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Event', EventSchema);
