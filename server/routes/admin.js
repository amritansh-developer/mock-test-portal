const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const Attempt = require('../models/Attempt');
const Student = require('../models/Student');

// @route   GET /api/admin/students
// @desc    Get all students
router.get('/students', auth, isAdmin, async (req, res) => {
  try {
    const students = await Student.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/attempts
// @desc    Get all attempts by all students
router.get('/attempts', auth, isAdmin, async (req, res) => {
  try {
    const attempts = await Attempt.find()
      .populate('student', 'name rollNumber') // Get student details
      .sort({ startedAt: -1 }); // Newest first
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/attempts/:id/grade
// @desc    Manually grade Section A & B
router.put('/attempts/:id/grade', auth, isAdmin, async (req, res) => {
  try {
    const { sectionAScore, sectionBScore } = req.body;
    
    let attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

    // Update scores
    attempt.score.sectionA = sectionAScore;
    attempt.score.sectionB = sectionBScore;
    attempt.score.total = sectionAScore + sectionBScore + attempt.score.sectionC;
    attempt.status = 'graded';

    await attempt.save();
    res.json(attempt);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;