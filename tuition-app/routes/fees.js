const express = require('express');
const auth = require('../middleware/auth');
const { FeePayment } = require('../models');

const router = express.Router();
router.use(auth);

// Get all fee payments
router.get('/', async (req, res) => {
  try {
    const payments = await FeePayment.findAll();
    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Record fee payment
router.post('/', async (req, res) => {
  try {
    const payment = await FeePayment.create(req.body);
    res.status(201).json(payment);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

