const express = require('express');
const auth = require('../middleware/auth');
const { Teacher, Subject } = require('../models');

const router = express.Router();
router.use(auth);

// Get all teachers with their subjects
router.get('/', async (req, res) => {
  try {
    const teachers = await Teacher.findAll({ include: Subject });
    res.json(teachers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create teacher
router.post('/', async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json(teacher);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Update teacher
router.put('/:id', async (req, res) => {
  try {
    await Teacher.update(req.body, { where: { id: req.params.id } });
    res.json({ msg: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete teacher
router.delete('/:id', async (req, res) => {
  try {
    await Teacher.destroy({ where: { id: req.params.id } });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

