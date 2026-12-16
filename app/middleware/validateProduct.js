// middleware/validateProduct.js - checks the request body before a product is saved
// through the API (Lecture 13: a small validation middleware in a chain).
// If something is wrong it answers 422 (Unprocessable Content) and the controller never runs.

const { CATEGORIES } = require('../models/Product');

function validateProduct(req, res, next) {
  const { name, category, price, stock } = req.body || {};
  const errors = [];

  if (!name || String(name).trim().length < 2) errors.push('name is required (2+ characters)');
  if (!CATEGORIES.includes(category)) errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
  if (price === undefined || isNaN(price) || Number(price) < 0) errors.push('price must be a number 0 or more');
  if (stock !== undefined && (isNaN(stock) || Number(stock) < 0)) errors.push('stock must be a number 0 or more');

  if (errors.length > 0) {
    return res.status(422).json({ success: false, error: 'Validation failed', details: errors });
  }
  next();
}

module.exports = validateProduct;
