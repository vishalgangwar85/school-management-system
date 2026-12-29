const mongoose = require('mongoose');

const FeeStructureSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  grade:        { type: String, required: true, trim: true },
  academicYear: { type: String, trim: true, default: '' },
  components: [{
    category:  { type: String, enum: ['tuition', 'transport', 'library', 'sports', 'exam', 'other'], default: 'tuition' },
    amount:    { type: Number, required: true, min: 0 },
    frequency: { type: String, enum: ['monthly', 'quarterly', 'annual', 'one_time'], default: 'monthly' },
  }],
  totalAmount:  { type: Number, default: 0, min: 0 },
  dueDate:      { type: Date },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

FeeStructureSchema.pre('save', function(next) {
  if (Array.isArray(this.components) && this.components.length > 0) {
    this.totalAmount = this.components.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  }
  next();
});

module.exports = mongoose.model('FeeStructure', FeeStructureSchema);
