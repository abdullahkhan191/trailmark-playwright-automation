// models/Order.js - an order placed at checkout (Lecture 14, Lab 12).
// "user" and "items.product" store only an ObjectId (a reference).
// Later, .populate() replaces those ids with the full User / Product documents.

const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    price: { type: Number, required: true, min: 0 },     // price at the time of buying
    quantity: { type: Number, required: true, min: [1, 'Quantity must be at least 1'] }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Placed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Placed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
