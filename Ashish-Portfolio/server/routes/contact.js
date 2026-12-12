const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');

const contactLimiter = rateLimit({
  windowMs: Number(process.env.CONTACT_RATE_WINDOW_MS) || 60 * 60 * 1000,
  max: Number(process.env.CONTACT_RATE_MAX) || 3,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true,
  message: {
    success: false,
    message: 'Too many messages from this network. Please try again later.'
  }
});

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const emailConfigured = process.env.EMAIL_USER
  && process.env.EMAIL_PASS
  && process.env.EMAIL_USER !== 'your-email@gmail.com'
  && process.env.EMAIL_PASS !== 'your-app-password';

const transporter = emailConfigured
  ? nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  : null;

// Submit contact form
router.post('/', contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message, website } = req.body;
    if (website) {
      return res.status(400).json({ success: false, message: 'Unable to process this request.' });
    }
    if (!name || !email || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid name, email, subject, and message.' });
    }
    if (String(name).length > 100 || String(subject).length > 160 || String(message).length > 5000) {
      return res.status(400).json({ success: false, message: 'Please keep the message within the allowed length.' });
    }
    if (!transporter || !emailConfigured) {
      return res.status(503).json({ success: false, message: 'Email delivery is not configured yet.' });
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `Portfolio Contact: ${String(subject).trim()}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>
      `
    };

    await transporter.sendMail(mailOptions);

    if (mongoose.connection.readyState === 1) {
      await new Contact({ name, email, subject, message }).save();
    }

    res.status(201).json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(502).json({ success: false, message: 'Email delivery failed. Please try again later.' });
  }
});

// Get all contacts (admin)
router.get('/', async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
