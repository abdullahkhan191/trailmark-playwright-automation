// routes/pageRoutes.js - public website pages (Lecture 11: express.Router).
const express = require('express');
const page = require('../controllers/pageController');

const router = express.Router();

router.get('/', page.home);
router.get('/about', page.about);
router.get('/shop', page.shop);
router.get('/products/:id', page.productDetails);   // :id is a route parameter -> req.params.id

module.exports = router;
