const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: String, required: true },
  startedAt: { type: Date, default: Date.now },
  submittedAt: { type: Date },
  timeTaken: { type: String }, // e.g., "1h 45m"
  
  // The exact questions presented to the student
  questions: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    section: String,
    questionText: String,
    options: [String], // Shuffled options for MCQs
    correctOptionIndex: Number // Remapped index for shuffled options
  }],
  
  // Student's answers
  answers: {
    sectionA: [{ questionId: String, answerText: String }],
    sectionB: [{ questionId: String, answerText: String }],
    sectionC: [{ questionId: String, selectedOptionIndex: Number }]
  },

  // Scores
  score: {
    sectionA: { type: Number, default: 0 },
    sectionB: { type: Number, default: 0 },
    sectionC: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  
  status: { type: String, default: 'pending' } // 'pending' (waiting for manual grading) or 'graded'
});

module.exports = mongoose.model('Attempt', attemptSchema);