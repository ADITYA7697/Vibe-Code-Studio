const jwt = require('jsonwebtoken');

function protect(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Unauthorized: missing Bearer token.' });
  }

  const token = authHeader.slice(7).trim();
  const secret = process.env.JWT_SECRET || 'vibecode_dev_fallback_secret';

  try {
    const decoded = jwt.verify(token, secret);
    req.user = { id: decoded.id, email: decoded.email, name: decoded.name };
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Unauthorized: invalid or expired token.' });
  }
}

module.exports = { protect };
