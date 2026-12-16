// utils/seedData.js - deletes all data and inserts the starting products and TEST accounts.
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const Feedback = require('../models/Feedback');

// The first 6 products are the same ones used in the Lab Mid project (js/data.js).
const products = [
  { name: 'Summit Daypack 28L', category: 'Packs', description: 'A comfortable everyday pack with a padded laptop sleeve.', price: 79, stock: 8, badge: 'Bestseller', image: '/images/backpack.jpg' },
  { name: 'Ridge Trail Boots', category: 'Footwear', description: 'Grippy, supportive boots for rough paths and wet weather.', price: 124, stock: 5, badge: 'New', image: '/images/boots.jpg' },
  { name: 'Ember Camp Lantern', category: 'Camp', description: 'Warm, adjustable light for the tent, table, or backyard.', price: 36, stock: 12, badge: 'Popular', image: '/images/lantern.jpg' },
  { name: 'Trail Bottle 750ml', category: 'Accessories', description: 'A lightweight reusable bottle with a secure carry loop.', price: 22, stock: 15, badge: 'Everyday', image: '/images/bottle.jpg' },
  { name: 'Basecamp Two Tent', category: 'Camp', description: 'A simple two-person shelter for relaxed weekend trips.', price: 189, stock: 3, badge: 'Limited', image: '/images/camp.jpg' },
  { name: 'Weekend Sleep Kit', category: 'Camp', description: 'A compact sleeping bag and mat for mild-weather camping.', price: 98, stock: 0, badge: 'Sold out', image: '/images/gear.jpg' },
  // New products added for the final project (so pagination has 2 pages).
  { name: 'Hilltop Hiking Pack 40L', category: 'Packs', description: 'A larger pack with a rain cover for overnight hikes.', price: 115, stock: 6, badge: 'New', image: '/images/backpack.jpg' },
  { name: 'Riverside Trail Sandals', category: 'Footwear', description: 'Quick-drying sandals for river crossings and camp.', price: 45, stock: 10, badge: '', image: '/images/boots.jpg' },
  { name: 'Insulated Steel Flask', category: 'Accessories', description: 'Keeps tea hot for 12 hours on cold mornings.', price: 30, stock: 20, badge: 'Popular', image: '/images/bottle.jpg' },
  { name: 'Pocket Camp Light', category: 'Camp', description: 'A small rechargeable light that clips onto a pack.', price: 18, stock: 25, badge: '', image: '/images/lantern.jpg' },
  { name: 'Trail Starter Bundle', category: 'Accessories', description: 'Bottle, light and first-aid pouch for day trips.', price: 60, stock: 4, badge: 'Bundle', image: '/images/gear.jpg' },
  { name: 'Lakeside Camp Chair', category: 'Camp', description: 'A folding chair that packs down to the size of a bottle.', price: 52, stock: 7, badge: '', image: '/images/camp.jpg' }
];

async function seedData() {
  await Promise.all([Product.deleteMany({}), User.deleteMany({}), Order.deleteMany({}), Feedback.deleteMany({})]);
  // Inserted one by one so that "featured" order (by _id) is always the same.
  for (const product of products) await Product.create(product);
  await User.insertMany([
    { name: 'Trailmark Admin', email: 'admin@trailmark.test', phone: '0300-1111111', password: await bcrypt.hash('Admin@123', 10), role: 'admin' },
    { name: 'Test Customer', email: 'customer@trailmark.test', phone: '0311-2222222', password: await bcrypt.hash('Customer@123', 10), role: 'customer' }
  ]);
}

module.exports = seedData;
