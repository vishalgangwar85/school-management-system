const mongoose = require('mongoose');

const GalleryImageSchema = new mongoose.Schema({
  album:        { type: mongoose.Schema.Types.ObjectId, ref: 'GalleryAlbum', default: null },
  title:        { type: String, required: true, trim: true },
  mediaType:    { type: String, enum: ['image', 'video'], default: 'image' },
  category:     { type: String, trim: true, default: 'Campus Life' },
  url:          { type: String, required: true, trim: true },
  thumbnailUrl: { type: String, default: '' },
  caption:      { type: String, default: '' },
  eventDate:    { type: Date, default: Date.now },
  order:        { type: Number, default: 0 },
  isPublished:  { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('GalleryImage', GalleryImageSchema);
