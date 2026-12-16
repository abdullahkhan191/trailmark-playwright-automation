// routes/api/authApi.js - mounted at /api/v1/auth
const express = require('express');
const authApi = require('../../controllers/authApiController');
const rateLimit = require('../../middleware/rateLimit');

const router = express.Router();

// At most 5 login attempts per minute from one IP address, then 429.
const loginLimiter = rateLimit({ windowMs: 60 * 1000, max: 5 });

router.post('/login', loginLimiter, authApi.login);

module.exports = router;
module.exports.loginLimiter = loginLimiter;
