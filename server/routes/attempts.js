const express = require('express');
const router = express.Router();
const Attempt = require('../models/Attempt');
const Question = require('../models/Question');
const auth = require('../middleware/auth');

// @route   POST /api/attempts
router.post('/', auth, async (req, res) => {
  try {
    const { subject, questions, answers, startedAt, timeTaken } = req.body;

    // Auto-grade Section C from DB (not frontend)
    let secCScore = 0;
    const mcqIds = questions.sectionC.map(q => q._id);
    const dbMcqs = await Question.find({ _id: { $in: mcqIds } });

    questions.sectionC.forEach((q) => {
      const dbQ = dbMcqs.find(d => d._id.toString() === q._id.toString());
      if (!dbQ) return;
      const studentAns = answers.sectionC.find(a => a.questionId.toString() === q._id.toString());
      if (studentAns && studentAns.selectedOptionIndex === dbQ.correctOptionIndex) {
        secCScore += 2;
      }
    });

    const newAttempt = new Attempt({
      student: req.student.id,
      subject,
      startedAt: startedAt || new Date(),
      submittedAt: new Date(),
      timeTaken,
      questions: [
        ...questions.sectionA.map(q => ({
          questionId: q._id,
          section: 'A',
          questionText: q.questionText
        })),
        ...questions.sectionB.map(q => ({
          questionId: q._id,
          section: 'B',
          questionText: q.questionText
        })),
        ...questions.sectionC.map(q => ({
          questionId: q._id,
          section: 'C',
          questionText: q.questionText,
          options: q.options
        }))
      ],
      answers,
      score: {
        sectionA: 0,
        sectionB: 0,
        sectionC: secCScore,
        total: secCScore
      },
      status: 'pending'
    });

    await newAttempt.save();
    res.status(201).json({ message: 'Attempt submitted successfully', attemptId: newAttempt._id, score: newAttempt.score });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/attempts/me and /:id remain unchanged
router.get('/me', auth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ student: req.student.id }).sort({ submittedAt: -1 });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.student.toString() !== req.student.id && req.student.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(attempt);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;