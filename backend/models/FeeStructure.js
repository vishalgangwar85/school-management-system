const mongoose = require('mongoose');

const FeeStructureItemSchema = new mongoose.Schema({
  category:  { type: String, enum: ['tuition', 'transport', 'library', 'sports', 'exam', 'other'], default: 'tuition' },
  label:     { type: String, required: true, trim: true },
  amount:    { type: Number, required: true, min: 0 },
  frequency: { type: String, enum: ['Monthly', 'Quarterly', 'Term', 'Annual', 'One-Time'], default: 'Annual' },
});

const FeeStructureSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  grade:        { type: String, required: true, trim: true },
  academicYear: { type: String, trim: true, default: '' },
  description:  { type: String, default: '' },
  items:        { type: [FeeStructureItemSchema], default: [] },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('FeeStructure', FeeStructureSchema);
