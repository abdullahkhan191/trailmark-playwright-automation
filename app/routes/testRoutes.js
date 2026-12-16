// routes/testRoutes.js - mounted at /__test__ ONLY when TEST_MODE=true.
// Puts the database and the login rate limiter back to a known state.
const express = require('express');
const seed = require('../utils/seedData');
const { loginLimiter } = require('./api/authApi');

const router = express.Router();

router.post('/reset', async (req, res) => {
  await seed();
  loginLimiter.reset();
  // Old sessions would keep carts that point at products which no longer exist.
  await new Promise((done) => req.sessionStore.clear(done));
  res.json({ success: true });
});

module.exports = router;
