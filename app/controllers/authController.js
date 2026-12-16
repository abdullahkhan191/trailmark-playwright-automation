// controllers/authController.js - register, login and logout for the WEBSITE (Lecture 14, Lab 11).
// Login state is kept in the session (express-session). Passwords are hashed with bcrypt.

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { validateRegister } = require('../utils/validators');

// GET /register
function showRegister(req, res) {
  res.render('register', { title: 'Create account', errors: {}, form: {} });
}

// POST /register
async function register(req, res) {
  const form = {
    name: (req.body.name || '').trim(),
    email: (req.body.email || '').trim().toLowerCase(),
    phone: (req.body.phone || '').trim()
  };

  // 1. Check every field with regular expressions.
  const errors = validateRegister(req.body);
  if (Object.keys(errors).length > 0) {
    // Form redisplay: show the form again WITH what the user typed (never the password).
    return res.status(422).render('register', { title: 'Create account', errors, form });
  }

  // 2. The email must not be used already -> 409 Conflict.
  const existing = await User.findOne({ email: form.email });
  if (existing) {
    return res.status(409).render('register', {
      title: 'Create account',
      errors: { email: 'An account with this email already exists.' },
      form
    });
  }

  // 3. Hash the password (10 salt rounds) and save the user.
  const hashed = await bcrypt.hash(req.body.password, 10);
  await User.create({ ...form, password: hashed });

  // 4. Flash message: shown once on the next page, then removed.
  req.flash('success', 'Account created. You can log in now.');
  res.redirect('/login');
}

// GET /login
function showLogin(req, res) {
  res.render('login', { title: 'Log in', email: '' });
}

// POST /login
async function login(req, res) {
  const email = (req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email });

  // bcrypt.compare hashes the typed password and compares it with the saved hash.
  const valid = user && (await bcrypt.compare(req.body.password || '', user.password));
  if (!valid) {
    req.flash('error', 'Invalid email or password.');
    return res.redirect('/login');
  }

  // Save a small, safe copy of the user in the session (no password).
  req.session.user = { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
  req.flash('success', `Welcome back, ${user.name}!`);
  res.redirect(user.role === 'admin' ? '/admin/products' : '/shop');
}

// POST /logout - destroys the session on the server.
function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');   // remove the session id cookie from the browser
    res.redirect('/');
  });
}

module.exports = { showRegister, register, showLogin, login, logout };
