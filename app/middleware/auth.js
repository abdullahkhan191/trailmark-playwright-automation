// middleware/auth.js - protects website pages using the SESSION (Lecture 14, Lab 11).
//
// Authentication = "is anyone logged in?"          -> requireAuth
// Authorization  = "is this user allowed to do it?" -> requireRole('admin')

// Only lets the request continue if a user is logged in.
function requireAuth(req, res, next) {
  if (req.session.user) return next();

  // fetch() requests from our JavaScript expect JSON, so send a 401 status code.
  if (req.get('Accept') && req.get('Accept').includes('application/json')) {
    return res.status(401).json({ success: false, error: 'Please log in first.' });
  }

  // Normal page requests: show a one-time message and go to the login page.
  req.flash('error', 'Please log in first.');
  res.redirect('/login');
}

// Returns a middleware that only allows users with the given role.
// Used like: requireRole('admin')
function requireRole(role) {
  return (req, res, next) => {
    if (req.session.user && req.session.user.role === role) return next();
    res.status(403).render('error', {
      title: 'Forbidden',
      status: 403,
      message: 'You do not have permission to open this page.'
    });
  };
}

module.exports = { requireAuth, requireRole };
