// controllers/productApiController.js - the REST API for products (Lecture 10/11, Labs 10, 12, 13).
// Every answer uses the same JSON shape ("envelope"):
//   success -> { success: true, data: ..., meta: ... }
//   failure -> { success: false, error: "..." }

const Product = require('../models/Product');
const { escapeRegex } = require('../utils/validators');

// Allowed sort options:  ?sort=price-asc  ->  { price: 1 }
const SORTS = {
  featured: { _id: 1 },          // _id grows with time, so this is the order products were added
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  name: { name: 1 }
};

// GET /api/v1/products?search=&category=&sort=&page=&limit=
async function listProducts(req, res) {
  const { search, category, sort } = req.query;

  // 1. Build the filter object from the query string.
  const filter = {};
  if (search) {
    filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };   // case-insensitive "contains"
  }
  if (category && category !== 'all') {
    filter.category = { $in: category.split(',') };   // "Camp,Packs" -> ["Camp", "Packs"]
  }

  // 2. Pagination (Lecture 14): skip the earlier pages, then take "limit" items.
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 6, 1), 50);
  const skip = (page - 1) * limit;

  // 3. Run both queries at the same time with Promise.all (Lecture 10).
  const [products, total] = await Promise.all([
    Product.find(filter)
      .select('-__v')                       // projection: hide the internal __v field
      .sort(SORTS[sort] || SORTS.featured)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: products,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) }
  });
}

// GET /api/v1/products/categories - list of category names used by the shop filter.
async function listCategories(req, res) {
  const categories = await Product.distinct('category');
  res.json({ success: true, data: categories.sort() });
}

// GET /api/v1/products/:id
async function getProduct(req, res) {
  const product = await Product.findById(req.params.id).select('-__v');
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  res.json({ success: true, data: product });
}

// POST /api/v1/products  (admin token)  -> 201 Created + Location header
async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201)
    .location(`/api/v1/products/${product._id}`)   // where the new resource can be found
    .json({ success: true, data: product });
}

// PUT /api/v1/products/:id  (admin token) - replaces the whole product.
async function replaceProduct(req, res) {
  const product = await Product.findOneAndReplace({ _id: req.params.id }, req.body, {
    new: true,
    runValidators: true
  });
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  res.json({ success: true, data: product });
}

// PATCH /api/v1/products/:id  (admin token) - changes only the fields that were sent.
async function updateProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  res.json({ success: true, data: product });
}

// DELETE /api/v1/products/:id  (admin token) -> 204 No Content (empty body)
async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  res.status(204).end();
}

module.exports = { listProducts, listCategories, getProduct, createProduct, replaceProduct, updateProduct, deleteProduct };
