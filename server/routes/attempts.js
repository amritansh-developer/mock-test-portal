const express = require('express');
const router = express.Router();
const Attempt = require('../models/Attempt');
const auth = require('../middleware/auth');

// @route   POST /api/attempts
// @desc    Submit a test attempt
router.post('/', auth, async (req, res) => {
  try {
    const { subject, questions, answers, startedAt, timeTaken } = req.body;

    // 1. Auto-grade Section C (MCQs)
    let secCScore = 0;
    questions.sectionC.forEach((q, index) => {
      // In the submitted answers, find the answer for this question
      const studentAnswer = answers.sectionC.find(a => a.questionId === q._id);
      
      // If the student selected the correct option
      if (studentAnswer && studentAnswer.selectedOptionIndex === q.correctOptionIndex) {
        secCScore += 2; // 2 marks per MCQ
      }
    });

    // 2. Prepare attempt data
    // Note: Section A and B are left as 0 until Admin grades them manually
    const newAttempt = new Attempt({
      student: req.student.id,
      subject,
      startedAt: startedAt || new Date(),
      submittedAt: new Date(),
      timeTaken,
      questions: [
        ...questions.sectionA.map(q => ({ ...q, section: 'A' })),
        ...questions.sectionB.map(q => ({ ...q, section: 'B' })),
        ...questions.sectionC.map(q => ({ ...q, section: 'C' }))
      ],
      answers,
      score: {
        sectionA: 0, // Pending manual grading
        sectionB: 0, // Pending manual grading
        sectionC: secCScore,
        total: secCScore // Total will be updated after manual grading
      },
      status: 'pending' // Indicates it needs manual grading for A & B
    });

    await newAttempt.save();
    res.status(201).json({ message: 'Attempt submitted successfully', attemptId: newAttempt._id, score: newAttempt.score });
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/attempts/me
// @desc    Get logged-in student's attempt history
router.get('/me', auth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ student: req.student.id }).sort({ submittedAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/attempts/:id
// @desc    Get a specific attempt by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    
    // Ensure student can only see their own attempt (unless they are admin)
    if (attempt.student.toString() !== req.student.id && req.student.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(attempt);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;