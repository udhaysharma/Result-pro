const express = require('express');
const router  = express.Router();
const { body, param, validationResult } = require('express-validator');
const Student = require('../models/Student');

// Helper: send validation errors
const validate = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return false;
  }
  return true;
};

// ── GET all students ─────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { branch, semester, search } = req.query;
    const filter = {};
    if (branch)   filter.branch   = branch;
    if (semester) filter.semester = Number(semester);
    if (search)   filter.name     = { $regex: search, $options: 'i' };

    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET single student ───────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student)
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST create student ──────────────────────────────────────
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required').trim(),
    body('rollNumber').notEmpty().withMessage('Roll number is required').trim(),
    body('email').isEmail().withMessage('Valid email is required'),
    body('branch').isIn(['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE']).withMessage('Invalid branch'),
    body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be 1-8'),
    body('year').isInt({ min: 1, max: 4 }).withMessage('Year must be 1-4'),
  ],
  async (req, res) => {
    if (!validate(req, res)) return;
    try {
      const existing = await Student.findOne({
        $or: [{ rollNumber: req.body.rollNumber }, { email: req.body.email }],
      });
      if (existing)
        return res.status(400).json({
          success: false,
          message: 'Student with this roll number or email already exists',
        });

      const student = await Student.create(req.body);
      res.status(201).json({ success: true, message: 'Student added successfully', data: student });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// ── PUT update student ───────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student)
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student updated successfully', data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE student ───────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student)
      return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
