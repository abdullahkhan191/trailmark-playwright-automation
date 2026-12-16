// controllers/cartController.js - the shopping cart, stored in the SESSION (Lecture 12, Lab 11).
// req.session.cart is an array like:
//   [ { productId, name, price, image, quantity }, ... ]
// The session lives on the server; the browser only keeps the session id cookie.

const Product = require('../models/Product');

function getCart(req) {
  if (!req.session.cart) req.session.cart = [];
  return req.session.cart;
}

// POST /cart/add   body (JSON): { productId, quantity }
// Called with fetch() from the shop page, so it answers with JSON.
async function addToCart(req, res) {
  const { productId } = req.body;
  const quantity = parseInt(req.body.quantity, 10) || 1;

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, error: 'Product not found' });

  const cart = getCart(req);
  const line = cart.find((item) => item.productId === productId);
  const alreadyInCart = line ? line.quantity : 0;

  if (alreadyInCart + quantity > product.stock) {
    return res.status(400).json({ success: false, error: `Only ${product.stock} left in stock` });
  }

  if (line) {
    line.quantity += quantity;
  } else {
    cart.push({ productId, name: product.name, price: product.price, image: product.image, quantity });
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  res.json({ success: true, message: `${product.name} added to cart`, cartCount });
}

// POST /cart/update/:id - changes the quantity of one line (HTML form).
async function updateQuantity(req, res) {
  const quantity = Number(req.body.quantity);
  const line = getCart(req).find((item) => item.productId === req.params.id);
  const product = line && (await Product.findById(req.params.id));

  if (!product) req.flash('error', 'Item is not in your cart.');
  else if (!Number.isInteger(quantity) || quantity < 1) req.flash('error', 'Quantity must be a whole number of 1 or more.');
  else if (quantity > product.stock) req.flash('error', `Only ${product.stock} left in stock`);
  else {
    line.quantity = quantity;
    req.flash('success', 'Cart updated.');
  }
  res.redirect('/cart');
}

// GET /cart - shows the cart page.
function showCart(req, res) {
  const cart = getCart(req);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Response header (Lecture 12): the cart changes often, so the browser must not cache it.
  res.set('Cache-Control', 'no-store');
  res.render('cart', { title: 'Your cart', cart, total });
}

// POST /cart/remove/:id - removes one product from the cart.
function removeFromCart(req, res) {
  req.session.cart = getCart(req).filter((item) => item.productId !== req.params.id);
  req.flash('success', 'Item removed from cart.');
  res.redirect('/cart');
}

// POST /cart/clear - empties the cart.
function clearCart(req, res) {
  req.session.cart = [];
  req.flash('success', 'Cart cleared.');
  res.redirect('/cart');
}

module.exports = { addToCart, updateQuantity, showCart, removeFromCart, clearCart };
