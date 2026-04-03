const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const authMiddleware = require('../middleware/authMiddleware');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // Placeholder, configure in .env
  auth: {
    user: process.env.EMAIL_USER || 'test@example.com',
    pass: process.env.EMAIL_PASS || 'password'
  }
});

// Get all leads (Protected)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new lead (e.g., from public website form)
router.post('/', async (req, res) => {
  try {
    const newLead = new Lead(req.body);
    const savedLead = await newLead.save();

    // Send automated email to the new lead
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_USER || 'no-reply@test.com',
        to: savedLead.email,
        subject: 'Thanks for reaching out!',
        text: `Hi ${savedLead.name},\n\nThanks for reaching out! We will contact you shortly.\n\nBest,\nThe NexCRM Team`
      });
      console.log('Automated email sent to:', savedLead.email);
    } catch (emailErr) {
      console.error('Failed to send email:', emailErr.message);
    }

    res.status(201).json(savedLead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update a lead (status, notes) (Protected)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const updatedLead = await Lead.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json(updatedLead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete a lead (Protected)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
