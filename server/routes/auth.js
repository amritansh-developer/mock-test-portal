const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

// @route   POST /api/auth/register
// @desc    Register a new student
router.post('/register', async (req, res) => {
  try {
    const { name, rollNumber, password } = req.body;

    // Check if student already exists
    let student = await Student.findOne({ rollNumber });
    if (student) {
      return res.status(400).json({ message: 'Student with this roll number already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create student
    student = new Student({
      name,
      rollNumber,
      password: hashedPassword,
      role: 'student' // Default role
    });

    await student.save();

    // Create token
    const token = jwt.sign({ id: student._id, role: student.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({ token, student: { id: student._id, name, rollNumber, role: student.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/login
// @desc    Login student/admin
router.post('/login', async (req, res) => {
  try {
    const { rollNumber, password } = req.body;

    // Check for user
    const student = await Student.findOne({ rollNumber });
    if (!student) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign({ id: student._id, role: student.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({ token, student: { id: student._id, name: student.name, rollNumber: student.rollNumber, role: student.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;