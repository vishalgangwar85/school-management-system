const mongoose = require('mongoose');

const GalleryAlbumSchema = new mongoose.Schema({
  title:         { type: String, required: true, trim: true },
  slug:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  category:      { type: String, trim: true, default: 'Campus Life' },
  description:   { type: String, default: '' },
  coverImageUrl: { type: String, default: '' },
  eventDate:     { type: Date, default: Date.now },
  isPublished:   { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('GalleryAlbum', GalleryAlbumSchema);
