// routes/adminRoutes.js - mounted at /admin. Only admins may use it.
const express = require('express');
const admin = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Two middlewares run in order: first "logged in?", then "is admin?".
router.use(requireAuth, requireRole('admin'));

router.get('/products', admin.listProducts);
router.get('/products/new', admin.newProductForm);
router.post('/products', admin.createProduct);
router.get('/products/:id/edit', admin.editProductForm);
router.post('/products/:id', admin.updateProduct);
router.delete('/products/:id', admin.deleteProduct);   // called with jQuery $.ajax

module.exports = router;
