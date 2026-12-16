// controllers/adminController.js - product management pages for the admin (Lecture 14).
// All routes using these functions are protected by requireAuth + requireRole('admin').

const Product = require('../models/Product');
const { CATEGORIES } = require('../models/Product');

// Turns the HTML form fields into a product object.
function readForm(body) {
  return {
    name: body.name,
    category: body.category,
    description: body.description,
    price: body.price,
    stock: body.stock,
    badge: body.badge,
    image: body.image || '/images/gear.jpg'
  };
}

// GET /admin/products - table of all products.
async function listProducts(req, res) {
  const products = await Product.find().sort({ category: 1, name: 1 });
  res.render('admin/products', { title: 'Manage products', products });
}

// GET /admin/products/new - empty form.
function newProductForm(req, res) {
  res.render('admin/form', { title: 'Add product', product: {}, categories: CATEGORIES, errors: [], action: '/admin/products' });
}

// POST /admin/products - create.
async function createProduct(req, res) {
  try {
    const product = await Product.create(readForm(req.body));
    req.flash('success', `"${product.name}" was added.`);
    res.redirect('/admin/products');
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    // Form redisplay with Mongoose's validation messages.
    const errors = Object.values(err.errors).map((e) => e.message);
    res.status(422).render('admin/form', { title: 'Add product', product: req.body, categories: CATEGORIES, errors, action: '/admin/products' });
  }
}

// GET /admin/products/:id/edit - form filled with the current values.
async function editProductForm(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    req.flash('error', 'Product not found.');
    return res.redirect('/admin/products');
  }
  res.render('admin/form', { title: 'Edit product', product, categories: CATEGORIES, errors: [], action: `/admin/products/${product._id}` });
}

// POST /admin/products/:id - update. (HTML forms can only send GET or POST.)
async function updateProduct(req, res) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, readForm(req.body), {
      new: true,            // return the updated document
      runValidators: true   // check min/enum rules on update too
    });
    if (!product) {
      req.flash('error', 'Product not found.');
      return res.redirect('/admin/products');
    }
    req.flash('success', `"${product.name}" was updated.`);
    res.redirect('/admin/products');
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    const errors = Object.values(err.errors).map((e) => e.message);
    res.status(422).render('admin/form', {
      title: 'Edit product', product: { ...req.body, _id: req.params.id }, categories: CATEGORIES, errors, action: `/admin/products/${req.params.id}`
    });
  }
}

// DELETE /admin/products/:id - called by jQuery $.ajax, so it answers with JSON.
async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
  res.json({ success: true, message: `"${product.name}" was deleted.` });
}

module.exports = { listProducts, newProductForm, createProduct, editProductForm, updateProduct, deleteProduct };
