// routes/authRoutes.js - register / login / logout pages (session based).
const express = require('express');
const auth = require('../controllers/authController');

const router = express.Router();

router.get('/register', auth.showRegister);
router.post('/register', auth.register);
router.get('/login', auth.showLogin);
router.post('/login', auth.login);
router.post('/logout', auth.logout);

module.exports = router;
