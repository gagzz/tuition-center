const express = require('express');
const auth = require('../middleware/auth');
const {
  Student,
  StudentClassHistory,
  StudentSubjectEnrollment,
  Subject,
  FeePayment
} = require('../models');

const router = express.Router();

router.use(auth);

router.get('/plain', async (req, res) => {
  try {
    const students = await Student.findAll();
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});


// Get all students with related info
router.get('/', async (req, res) => {
  try {
    const students = await Student.findAll(); // no include for now
    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});



// Create student
router.post('/', async (req, res) => {
  try {
    console.log('Incoming student body:', req.body);
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    console.error('Error creating student:', err);
    res.status(400).json({ msg: err.message });
  }
});


// Update
router.put('/:id', async (req, res) => {
  try {
    await Student.update(req.body, { where: { id: req.params.id } });
    res.json({ msg: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  try {
    await Student.destroy({ where: { id: req.params.id } });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;
