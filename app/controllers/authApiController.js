// controllers/authApiController.js - login for the REST API using JWT (Lab 13).
// Instead of a session, the API gives the client a signed token.

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/v1/auth/login   body (JSON): { email, password }
async function login(req, res) {
  const { email = '', password = '' } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'email and password are required' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) {
    return res.status(401).json({ success: false, error: 'Invalid email or password' });
  }

  // The token contains the user's id, name and role, signed with JWT_SECRET. Valid for 1 hour.
  const token = jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ success: true, data: { token, user: { name: user.name, role: user.role } } });
}

module.exports = { login };
