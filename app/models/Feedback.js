// models/Feedback.js - a message sent from the feedback page.
const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
