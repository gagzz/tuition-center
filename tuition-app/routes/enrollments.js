const express = require('express');
const auth = require('../middleware/auth');
const { StudentSubjectEnrollment } = require('../models');

const router = express.Router();
router.use(auth);

// Get all enrollments
router.get('/', async (req, res) => {
  try {
    const enrollments = await StudentSubjectEnrollment.findAll();
    res.json(enrollments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create enrollment (assign subject to student, allow feeOverride)
router.post('/', async (req, res) => {
  try {
    const enrollment = await StudentSubjectEnrollment.create(req.body);
    res.status(201).json(enrollment);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Update enrollment
router.put('/:id', async (req, res) => {
  try {
    await StudentSubjectEnrollment.update(req.body, { where: { id: req.params.id } });
    res.json({ msg: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete enrollment
router.delete('/:id', async (req, res) => {
  try {
    await StudentSubjectEnrollment.destroy({ where: { id: req.params.id } });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

