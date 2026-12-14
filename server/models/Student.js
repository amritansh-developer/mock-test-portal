const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' }, // 'student' or 'admin'
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);