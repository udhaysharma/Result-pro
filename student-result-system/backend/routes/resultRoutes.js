const express = require('express');
const router  = express.Router();
const Result  = require('../models/Result');
const Student = require('../models/Student');

// ── GET all results ──────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const results = await Result.find()
      .populate('student', 'name rollNumber branch semester')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: results.length, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET result by student ID ─────────────────────────────────
router.get('/student/:studentId', async (req, res) => {
  try {
    const results = await Result.find({ student: req.params.studentId })
      .populate('student', 'name rollNumber branch year')
      .sort({ semester: 1 });
    res.json({ success: true, count: results.length, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET single result ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await Result.findById(req.params.id).populate(
      'student',
      'name rollNumber branch year email phone'
    );
    if (!result)
      return res.status(404).json({ success: false, message: 'Result not found' });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST create result ───────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { student, semester, academicYear, subjects } = req.body;

    if (!student || !semester || !academicYear || !subjects || subjects.length === 0)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    // Check student exists
    const studentDoc = await Student.findById(student);
    if (!studentDoc)
      return res.status(404).json({ success: false, message: 'Student not found' });

    // Validate marks
    for (const sub of subjects) {
      if (sub.marksObtained > sub.maxMarks)
        return res.status(400).json({
          success: false,
          message: `Marks obtained cannot exceed max marks for ${sub.subjectName}`,
        });
    }

    // Check duplicate result
    const existing = await Result.findOne({ student, semester, academicYear });
    if (existing)
      return res.status(400).json({
        success: false,
        message: 'Result for this student, semester and academic year already exists',
      });

    const result = new Result({ student, semester, academicYear, subjects });
    await result.save();
    await result.populate('student', 'name rollNumber branch');

    res.status(201).json({ success: true, message: 'Result added successfully', data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PUT update result ────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const result = await Result.findById(req.params.id);
    if (!result)
      return res.status(404).json({ success: false, message: 'Result not found' });

    Object.assign(result, req.body);
    await result.save(); // triggers pre-save hooks for recalculation
    await result.populate('student', 'name rollNumber branch');

    res.json({ success: true, message: 'Result updated successfully', data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── DELETE result ────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result)
      return res.status(404).json({ success: false, message: 'Result not found' });
    res.json({ success: true, message: 'Result deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
