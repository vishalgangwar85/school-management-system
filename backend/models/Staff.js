const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
  user:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeId:       { type: String, required: true, unique: true, uppercase: true, trim: true },
  designation:      { type: String, required: true, trim: true },
  department:       { type: String, required: true, trim: true, default: 'Administration' },
  category:         { type: String, enum: ['administrative', 'faculty_support', 'library', 'lab', 'transport', 'accounts', 'other'], default: 'administrative' },
  qualification:    { type: String, trim: true, default: '' },
  phone:            { type: String, trim: true, default: '' },
  address:          { type: String, trim: true, default: '' },
  dateOfJoining:    { type: Date, default: Date.now },
  salary:           { type: Number, default: 0 },
  responsibilities: { type: [String], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Staff', StaffSchema);
