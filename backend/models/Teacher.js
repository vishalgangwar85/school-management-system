const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  employeeId:      { type: String, required: true, unique: true, uppercase: true, trim: true },
  department:      { type: String, required: true, trim: true },
  subjects:        { type: [String], default: [] },
  qualification:   String,
  phone:           String,
  address:         String,
  dateOfJoining:   { type: Date, default: Date.now },
  salary:          { type: Number, default: 0 },
  assignedClasses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
}, { timestamps: true });

module.exports = mongoose.model('Teacher', TeacherSchema);
