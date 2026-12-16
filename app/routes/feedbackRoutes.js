// routes/feedbackRoutes.js - mounted at /feedback
const express = require('express');
const Feedback = require('../models/Feedback');
const { patterns } = require('../utils/validators');

const router = express.Router();
const render = (res, status, errors, form) =>
  res.status(status).render('feedback', { title: 'Feedback', errors, form });

router.get('/', (req, res) => render(res, 200, {}, {}));

router.post('/', async (req, res) => {
  const form = {
    email: (req.body.email || '').trim(),
    rating: req.body.rating || '',
    message: (req.body.message || '').trim()
  };
  const errors = {};
  if (!patterns.email.test(form.email)) errors.email = 'Enter a valid email address.';
  if (!['1', '2', '3', '4', '5'].includes(form.rating)) errors.rating = 'Choose a rating.';
  if (form.message.length < 10) errors.message = 'Feedback must be at least 10 characters.';
  if (Object.keys(errors).length) return render(res, 422, errors, form);

  await Feedback.create(form);
  req.flash('success', 'Thank you for your feedback.');
  res.redirect('/feedback');
});

module.exports = router;
