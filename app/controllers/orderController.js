// controllers/orderController.js - checkout and "My orders" (Lecture 14, Lab 12).

const Order = require('../models/Order');
const Product = require('../models/Product');

// POST /orders - turns the session cart into an Order document.
async function placeOrder(req, res) {
  const cart = req.session.cart || [];
  if (cart.length === 0) {
    req.flash('error', 'Your cart is empty.');
    return res.redirect('/cart');
  }

  // 1. Check stock again and use the price from the database (not from the browser).
  const items = [];
  for (const line of cart) {
    const product = await Product.findById(line.productId);
    if (!product || product.stock < line.quantity) {
      req.flash('error', `Sorry, "${line.name}" does not have enough stock.`);
      return res.redirect('/cart');
    }
    items.push({ product: product._id, price: product.price, quantity: line.quantity });
  }
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // 2. Save the order. "user" and "items.product" are references (ObjectIds).
  await Order.create({ user: req.session.user.id, items, total });

  // 3. Reduce the stock of each product ($inc with a negative number).
  for (const item of items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
  }

  req.session.cart = [];
  req.flash('success', `Order placed! Total: $${total.toFixed(2)}`);
  res.redirect('/orders');
}

// GET /orders - the logged-in user's orders.
// .populate('items.product') replaces each product id with the full product document,
// similar to a JOIN in SQL (Lecture 13/14).
async function myOrders(req, res) {
  const orders = await Order.find({ user: req.session.user.id })
    .populate('items.product', 'name image category')   // projection: only these fields
    .sort({ createdAt: -1 });
  res.render('orders', { title: 'My orders', orders });
}

// POST /orders/:id/cancel - the owner cancels a "Placed" order and the stock goes back.
async function cancelOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, user: req.session.user.id });
  if (!order || order.status !== 'Placed') {
    req.flash('error', 'This order cannot be cancelled.');
    return res.redirect('/orders');
  }
  order.status = 'Cancelled';
  await order.save();
  for (const item of order.items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
  req.flash('success', 'Order cancelled.');
  res.redirect('/orders');
}

module.exports = { placeOrder, myOrders, cancelOrder };
