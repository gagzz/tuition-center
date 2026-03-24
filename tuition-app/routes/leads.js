const express = require('express');
const auth = require('../middleware/auth');
const { Lead, FollowUp } = require('../models');

const router = express.Router();
router.use(auth);

// Get all leads with follow-ups
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.findAll({ include: FollowUp });
    res.json(leads);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create lead
router.post('/', async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json(lead);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

// Add follow-up to a lead
router.post('/:id/followups', async (req, res) => {
  try {
    const leadId = req.params.id;
    const followUp = await FollowUp.create({ ...req.body, LeadId: leadId });
    res.status(201).json(followUp);
  } catch (err) {
    console.error(err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;

