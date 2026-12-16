// models/Product.js - the shape of one product document (Lecture 14, Lab 12).
// A Schema lists the fields, their types and validation rules.
// mongoose.model() turns the schema into a Model we can use to create, find, update and delete.

const mongoose = require('mongoose');

const CATEGORIES = ['Packs', 'Footwear', 'Camp', 'Accessories'];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [60, 'Name can be at most 60 characters']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Category must be Packs, Footwear, Camp or Accessories' }
    },
    description: { type: String, trim: true, default: '' },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    stock: { type: Number, default: 0, min: [0, 'Stock cannot be negative'] },
    badge: { type: String, trim: true, default: '' },            // small label such as "New"
    image: { type: String, default: '/images/gear.jpg' }         // path of the picture in /public
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
module.exports.CATEGORIES = CATEGORIES;
