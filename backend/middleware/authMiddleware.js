const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../controllers/authController');

// Verifies the JWT sent in the Authorization header ("Bearer <token>")
// and attaches the decoded payload ({ id, role }) to req.user.
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired.' });
  }
};

// Restricts a route to admin/doctor-role users only.
const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access only.' });
  }
  next();
};

module.exports = { protect, adminOnly };
