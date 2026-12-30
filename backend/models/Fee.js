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

FeeSchema.pre('save', function(next) {
  if (this.status === 'paid' && !this.receiptNumber) {
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    this.receiptNumber = `REC-${new Date().getFullYear()}-${rand}`;
  }
  next();
});

module.exports = mongoose.model('Fee', FeeSchema);
