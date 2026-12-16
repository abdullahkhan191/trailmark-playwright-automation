// controllers/pageController.js - the public pages of the website.
// These pages are built on the server with EJS (Server-Side Rendering, Lecture 14),
// except /shop, whose product grid is built in the browser (Client-Side Rendering).

const Product = require('../models/Product');

// GET /  - home page with 3 featured products from the database.
async function home(req, res) {
  const featured = await Product.find({ stock: { $gt: 0 } })   // only products in stock
    .sort({ price: -1 })                                      // most expensive first
    .limit(3);
  res.render('home', { title: 'Home', featured });
}

// GET /about
function about(req, res) {
  res.render('about', { title: 'About' });
}

// GET /shop  - sends only the page "shell". public/js/shop.js then loads
// the products from the REST API with fetch() and builds the cards (CSR).
function shop(req, res) {
  res.render('shop', { title: 'Shop' });
}

// GET /products/:id  - one product.
// Content negotiation (Lecture 12): the same URL answers with HTML for a browser
// and with JSON for a client that sends the header  Accept: application/json
async function productDetails(req, res) {
  const product = await Product.findById(req.params.id);   // invalid id -> CastError -> 400 in error handler
  if (!product) {
    return res.status(404).render('error', { title: 'Not found', status: 404, message: 'This product does not exist.' });
  }

  res.format({
    html: () => res.render('product', { title: product.name, product }),
    json: () => res.json({ success: true, data: product }),
    default: () => res.status(406).send('Not Acceptable')
  });
}

module.exports = { home, about, shop, productDetails };
