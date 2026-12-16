// routes/api/productApi.js - REST API for products, mounted at /api/v1/products
//
//   Method  URL                          Who
//   GET     /api/v1/products             everyone   (search, category, sort, page, limit)
//   GET     /api/v1/products/categories  everyone
//   GET     /api/v1/products/:id         everyone
//   POST    /api/v1/products             admin token
//   PUT     /api/v1/products/:id         admin token
//   PATCH   /api/v1/products/:id         admin token
//   DELETE  /api/v1/products/:id         admin token

const express = require('express');
const api = require('../../controllers/productApiController');
const { verifyToken, requireTokenRole } = require('../../middleware/jwtAuth');
const validateProduct = require('../../middleware/validateProduct');

const router = express.Router();
const adminOnly = [verifyToken, requireTokenRole('admin')];   // an array of middleware

router.get('/', api.listProducts);
router.get('/categories', api.listCategories);   // must come before '/:id'
router.get('/:id', api.getProduct);

router.post('/', adminOnly, validateProduct, api.createProduct);
router.put('/:id', adminOnly, validateProduct, api.replaceProduct);
router.patch('/:id', adminOnly, api.updateProduct);
router.delete('/:id', adminOnly, api.deleteProduct);

module.exports = router;
