// server.js - the starting point of the Trailmark website.
// Run with:  npm start   then open http://localhost:3000
//
// Express runs middleware IN THE ORDER it is registered (Lecture 13), so this file
// is arranged from top to bottom in the same order a request travels through it:
//   settings -> built-in middleware -> third-party middleware -> custom middleware
//   -> routes -> 404 handler -> error handler

require('dotenv').config({ quiet: true });   // loads .env into process.env

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const flash = require('connect-flash');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const cors = require('cors');

const connectDB = require('./config/db');
const apiLogger = require('./middleware/logger');
const visitCounter = require('./middleware/visitCounter');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- 1. View engine: EJS templates with one shared layout (Lecture 14) ----------
app.set('view engine', 'ejs');
app.set('views', './views');
app.use(expressLayouts);
app.set('layout', 'layout');          // views/layout.ejs wraps every page

// ---------- 2. Built-in middleware (Lecture 13) ----------
app.use(express.static('public'));                  // serves /css, /js and /images files
app.use(express.json());                            // reads JSON bodies   -> req.body
app.use(express.urlencoded({ extended: true }));    // reads HTML form bodies -> req.body

// ---------- 3. Third-party middleware ----------
app.use(morgan('dev'));                              // logs every request: GET /shop 200 4 ms
app.use(cookieParser());                             // reads cookies -> req.cookies
app.use(session({
  secret: process.env.SESSION_SECRET,                // signs the session id cookie
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));
app.use(flash());                                    // req.flash() one-time messages (needs sessions)
app.use('/api', cors());                             // lets other websites call our API (Lecture 13)

// ---------- 4. Our own (custom) middleware ----------
app.use('/api', apiLogger);                          // path-limited: only for /api requests
app.use(visitCounter);                               // cookie visit counter

// Values that every EJS view can use (res.locals).
app.use((req, res, next) => {
  const cart = req.session.cart || [];
  res.locals.currentUser = req.session.user || null;
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  // Read flash messages only if some exist, so we do not create a session for every visitor.
  const hasFlash = Boolean(req.session.flash);
  res.locals.successMessages = hasFlash ? req.flash('success') : [];
  res.locals.errorMessages = hasFlash ? req.flash('error') : [];
  res.locals.path = req.path;                        // used to highlight the current menu link
  next();
});

// ---------- 5. Routes ----------
app.use('/', require('./routes/pageRoutes'));
app.use('/', require('./routes/authRoutes'));
app.use('/cart', require('./routes/cartRoutes'));
app.use('/orders', require('./routes/orderRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

app.use('/feedback', require('./routes/feedbackRoutes'));

// Reset hook for automated tests. It exists only when TEST_MODE=true.
if (process.env.TEST_MODE === 'true') app.use('/__test__', require('./routes/testRoutes'));

// REST API, version 1. If the response format changes one day, we can add /api/v2
// and old clients that use /api/v1 keep working (API versioning, Lab 13).
app.use('/api/v1/products', require('./routes/api/productApi'));
app.use('/api/v1/auth', require('./routes/api/authApi'));

// ---------- 6. 404 handler: no route matched ----------
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, error: `Route ${req.method} ${req.originalUrl} not found` });
  }
  res.status(404).render('error', { title: 'Page not found', status: 404, message: 'The page you are looking for does not exist.' });
});

// ---------- 7. Error-handling middleware: has FOUR parameters (err, req, res, next) ----------
// Any error thrown in a route (or a rejected await) ends up here.
app.use((err, req, res, next) => {
  let status = 500;
  let message = 'Something went wrong on the server.';

  if (err.name === 'CastError') {                    // e.g. /products/abc is not a valid id
    status = 400; message = 'Invalid id format.';
  } else if (err.name === 'ValidationError') {       // Mongoose schema rule failed
    status = 422; message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {                   // unique field (email) already exists
    status = 409; message = 'This record already exists.';
  } else if (err.type === 'entity.parse.failed') {   // the client sent broken JSON
    status = 400; message = 'Request body is not valid JSON.';
  }

  if (status === 500) console.error(err);            // print unexpected errors for the developer

  if (req.path.startsWith('/api') || req.get('Accept') === 'application/json') {
    return res.status(status).json({ success: false, error: message });
  }
  res.status(status).render('error', { title: 'Error', status, message });
});

// ---------- 8. Connect to MongoDB, then start listening ----------
connectDB()
  .then(() => {
    // In Express 5 the listen callback receives an error if the port is already in use.
    app.listen(PORT, (err) => {
      if (err) {
        console.error(`Port ${PORT} is busy. Is Trailmark already running in another window?`);
        process.exit(1);
      }
      console.log(`Trailmark is running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB. Did you run "npm run db"?', err.message);
    process.exit(1);
  });
