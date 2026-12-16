// middleware/visitCounter.js - counts page visits with a COOKIE (Lecture 12, Lab 11).
// A cookie is a small value stored in the browser and sent back with every request.
// cookie-parser (set up in server.js) puts the cookies in req.cookies.

function visitCounter(req, res, next) {
  // Only count normal page views, not API calls.
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    const visits = (parseInt(req.cookies.visits, 10) || 0) + 1;

    res.cookie('visits', visits, {
      maxAge: 1000 * 60 * 60 * 24 * 30, // keep for 30 days (in milliseconds)
      httpOnly: true,                    // JavaScript in the page cannot read it
      sameSite: 'lax'                    // not sent with most cross-site requests
    });

    res.locals.visits = visits;          // res.locals values are available in every EJS view
  }
  next();
}

module.exports = visitCounter;
