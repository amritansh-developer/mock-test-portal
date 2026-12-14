const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const auth = require('../middleware/auth');

// Helper function to shuffle an array
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// @route   GET /api/questions/:subject
// @desc    Get a randomized paper for a subject (Format: Sec A 4Qs, Sec B 2Qs, Sec C 20Qs)
router.get('/:subject', auth, async (req, res) => {
  try {
    const subject = req.params.subject;

    const allQuestions = await Question.find({ subject });

    if (allQuestions.length === 0) {
      return res.status(404).json({ message: 'No questions found for this subject' });
    }

    const secA_Pool = allQuestions.filter(q => q.section === 'A');
    const secB_Pool = allQuestions.filter(q => q.section === 'B');
    const secC_Pool = allQuestions.filter(q => q.section === 'C');

    // Random pick, no option shuffling
    const selectedA = shuffleArray(secA_Pool).slice(0, 4).map(q => ({
      _id: q._id,
      questionText: q.questionText
    }));

    const selectedB = shuffleArray(secB_Pool).slice(0, 2).map(q => ({
      _id: q._id,
      questionText: q.questionText
    }));

    const selectedC = shuffleArray(secC_Pool).slice(0, 20).map(q => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options
      // correctOptionIndex intentionally NOT sent
    }));

    res.json({
      subject,
      sectionA: selectedA,
      sectionB: selectedB,
      sectionC: selectedC
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;