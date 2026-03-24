const express = require('express');
const auth = require('../middleware/auth');
const { Subject, Teacher } = require('../models');

const router = express.Router();
router.use(auth);

// Get all subjects (with teacher basic info)
router.get('/', async (req, res) => {
  try {
    const subjects = await Subject.findAll({ include: Teacher });
    res.json(subjects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create subject
router.post('/', async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Update subject
router.put('/:id', async (req, res) => {
  try {
    await Subject.update(req.body, { where: { id: req.params.id } });
    res.json({ msg: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete subject
router.delete('/:id', async (req, res) => {
  try {
    await Subject.destroy({ where: { id: req.params.id } });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

