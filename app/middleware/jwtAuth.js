// middleware/jwtAuth.js - protects the REST API using a JWT token (Lab 13).
//
// The website uses sessions. The API uses tokens instead:
// 1. The client logs in at POST /api/v1/auth/login and receives a token.
// 2. It sends the token in every request header:  Authorization: Bearer <token>
// 3. verifyToken checks the token's signature with JWT_SECRET.

const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.get('Authorization') || '';
  const [type, token] = header.split(' ');          // "Bearer abc.def.ghi" -> ["Bearer", "abc.def.ghi"]

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, error: 'Token missing. Log in at /api/v1/auth/login' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);  // { id, name, role } from the token
    next();
  } catch (err) {
    res.status(401).json({ success: false, error: 'Token is invalid or expired' });
  }
}

// Only allows tokens that belong to a user with the given role.
function requireTokenRole(role) {
  return (req, res, next) => {
    if (req.user.role === role) return next();
    res.status(403).json({ success: false, error: `Forbidden: only ${role} users can do this` });
  };
}

module.exports = { verifyToken, requireTokenRole };
