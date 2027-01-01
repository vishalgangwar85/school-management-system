const mongoose = require('mongoose');

const FeeSchema = new mongoose.Schema({
  student:       { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount:        { type: Number, required: true, min: 0 },
  type:          { type: String, enum: ['tuition', 'transport', 'library', 'sports', 'exam', 'other'], default: 'tuition' },
  status:        { type: String, enum: ['paid', 'pending', 'overdue'], default: 'pending' },
  dueDate:       { type: Date, required: true },
  paidDate:      Date,
  month:         String,
  year:          Number,
  paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'cheque', 'office_upi', 'other'], default: 'cash' },
  receiptNumber: { type: String, unique: true, sparse: true, trim: true },
  transactionId: String,
  remarks:       String,
  collectedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const { generateShortCode } = require('../utils/validators');

FeeSchema.pre('save', function(next) {
  if (this.status === 'paid' && !this.receiptNumber) {
    this.receiptNumber = `REC-${new Date().getFullYear()}-${generateShortCode(4)}`;
  }
  next();
});

module.exports = mongoose.model('Fee', FeeSchema);
