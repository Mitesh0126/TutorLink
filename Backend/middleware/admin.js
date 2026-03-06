const User = require('../models/user');

const adminMiddleware = async (req, res, next) => {
  try {
    // Assuming you attach the user to req.user in your 'auth.js' middleware
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: "Server Error during admin check" });
  }
};

module.exports = adminMiddleware;
