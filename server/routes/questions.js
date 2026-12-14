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

    // Fetch all questions for this subject from DB
    const allQuestions = await Question.find({ subject });

    if (allQuestions.length === 0) {
      return res.status(404).json({ message: 'No questions found for this subject' });
    }

    // 1. Separate by sections
    const secA_Pool = allQuestions.filter(q => q.section === 'A');
    const secB_Pool = allQuestions.filter(q => q.section === 'B');
    const secC_Pool = allQuestions.filter(q => q.section === 'C');

    // 2. Randomize and select
    // Section A: Pick 4
    const selectedA = shuffleArray(secA_Pool).slice(0, 4);
    // Section B: Pick 2
    const selectedB = shuffleArray(secB_Pool).slice(0, 2);
    // Section C: Pick 20
    const selectedC = shuffleArray(secC_Pool).slice(0, 20);

    // 3. Prepare Section C (Shuffle options and remap correct answer)
    const finalSecC = selectedC.map(q => {
      // Create an array of indices [0, 1, 2, 3]
      let indices = q.options.map((_, i) => i);
      // Shuffle the indices
      let shuffledIndices = shuffleArray(indices);
      
      // Build the new shuffled options array
      let newOptions = shuffledIndices.map(i => q.options[i]);
      
      // Find where the original correct answer index went in the new array
      let newCorrectIndex = shuffledIndices.indexOf(q.correctOptionIndex);

      return {
        _id: q._id,
        questionText: q.questionText,
        options: newOptions,
        correctOptionIndex: newCorrectIndex // Send this so frontend can auto-grade immediately if needed, or save it
      };
    });

    // 4. Combine into the final paper format
    const paper = {
      subject,
      sectionA: selectedA,
      sectionB: selectedB,
      sectionC: finalSecC
    };

    res.json(paper);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;