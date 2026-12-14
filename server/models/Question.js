const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  subject: { type: String, required: true }, // e.g., 'core-java', 'dsa-python'
  section: { type: String, required: true }, // 'A', 'B', or 'C'
  questionText: { type: String, required: true },
  // For MCQs (Section C)
  options: [{ type: String }], 
  correctOptionIndex: { type: Number }, 
  // For Section A & B
  modelAnswer: { type: String } 
});

module.exports = mongoose.model('Question', questionSchema);