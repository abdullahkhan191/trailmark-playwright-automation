// middleware/logger.js - our own (custom) logging middleware (Lecture 13, Lab 11).
// Every middleware has the shape (req, res, next).
// In server.js it is mounted only on "/api", so it runs only for API requests.

function apiLogger(req, res, next) {
  req.requestTime = new Date().toISOString();              // other code can read this later
  const hasToken = req.get('Authorization') ? 'with token' : 'no token';
  console.log(`[API] ${req.requestTime} ${req.method} ${req.originalUrl} (${hasToken})`);
  next(); // pass control to the next middleware/route, otherwise the request hangs
}

module.exports = apiLogger;
