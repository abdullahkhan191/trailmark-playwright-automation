// routes/orderRoutes.js - mounted at /orders. Only logged-in users may use it.
const express = require('express');
const orders = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Router-level middleware (Lecture 13): runs before every route in this router.
router.use(requireAuth);

router.get('/', orders.myOrders);      // GET  /orders  -> My orders page
router.post('/', orders.placeOrder);   // POST /orders  -> checkout

router.post('/:id/cancel', orders.cancelOrder);

module.exports = router;
