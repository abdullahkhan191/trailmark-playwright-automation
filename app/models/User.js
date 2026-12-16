// models/User.js - a customer or admin account (Lecture 14).
// The password field stores a bcrypt HASH, never the real password.

const mongoose = require('mongoose');
const { patterns } = require('../utils/validators');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,        // two accounts cannot use the same email (duplicate = error 11000)
      lowercase: true,
      trim: true,
      match: [patterns.email, 'Email is not valid']   // regex check (Lecture 9)
    },
    phone: {
      type: String,
      trim: true,
      match: [patterns.phone, 'Phone must look like 0300-1234567']
    },
    password: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
