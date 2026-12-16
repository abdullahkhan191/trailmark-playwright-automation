// middleware/rateLimit.js - a simple rate limiter written without a package (Lab 11).
// It counts requests from each IP address. Too many requests in a short time -> 429.
// Used on the API login route to slow down password guessing.

function rateLimit({ windowMs, max }) {
  const hits = new Map(); // ip -> { count, start }

  const limiter = (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);

    // First request, or the time window is over: start counting again.
    if (!entry || now - entry.start > windowMs) {
      hits.set(req.ip, { count: 1, start: now });
      return next();
    }

    entry.count++;
    if (entry.count > max) {
      const waitSeconds = Math.ceil((windowMs - (now - entry.start)) / 1000);
      res.set('Retry-After', String(waitSeconds));       // response header (Lecture 12)
      return res.status(429).json({ success: false, error: `Too many requests. Try again in ${waitSeconds} seconds.` });
    }
    next();
  };
  limiter.reset = () => hits.clear();
  return limiter;
}

module.exports = rateLimit;
