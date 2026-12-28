const mongoose = require('mongoose');

const FeeSchema = new mongoose.Schema({
  student:       { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount:        { type: Number, required: true, min: 0 },
  type:          { type: String, enum: ['tuition','transport','library','sports','exam','other'], default: 'tuition' },
  status:        { type: String, enum: ['paid','pending','overdue'], default: 'pending' },
  dueDate:       { type: Date, required: true },
  paidDate:      Date,
  month:         String,
  year:          Number,
  transactionId: String,
  remarks:       String,
  collectedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Fee', FeeSchema);
