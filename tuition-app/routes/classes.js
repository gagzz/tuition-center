const express = require('express');
const auth = require('../middleware/auth');
const { Class } = require('../models');

const router = express.Router();
router.use(auth);

// Get all classes
router.get('/', async (req, res) => {
  try {
    const classes = await Class.findAll();
    res.json(classes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create class
router.post('/', async (req, res) => {
  try {
    const klass = await Class.create(req.body);
    res.status(201).json(klass);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Update class
router.put('/:id', async (req, res) => {
  try {
    await Class.update(req.body, { where: { id: req.params.id } });
    res.json({ msg: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete class
router.delete('/:id', async (req, res) => {
  try {
    await Class.destroy({ where: { id: req.params.id } });
    res.json({ msg: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

