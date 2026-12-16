// routes/cartRoutes.js - mounted at /cart in server.js
const express = require('express');
const cart = require('../controllers/cartController');

const router = express.Router();

router.get('/', cart.showCart);                 // GET  /cart
router.post('/add', cart.addToCart);            // POST /cart/add        (JSON, from fetch)
router.post('/remove/:id', cart.removeFromCart);// POST /cart/remove/:id (HTML form)
router.post('/clear', cart.clearCart);          // POST /cart/clear      (HTML form)

router.post('/update/:id', cart.updateQuantity); // POST /cart/update/:id (HTML form)

module.exports = router;
