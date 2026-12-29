const mongoose = require('mongoose');

const HomepageBannerSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  subtitle:    { type: String, trim: true, default: '' },
  imageUrl:    { type: String, required: true, trim: true },
  ctaText:     { type: String, trim: true, default: 'Apply for Admission' },
  ctaLink:     { type: String, trim: true, default: '/admissions' },
  order:       { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('HomepageBanner', HomepageBannerSchema);
