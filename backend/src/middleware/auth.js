const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'agrismart_super_secret_jwt_key_2026');

      let user = null;
      if (mongoose.connection.readyState === 1 && decoded.id) {
        try {
          const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), 5000));
          user = await Promise.race([User.findById(decoded.id).select('-password'), timeoutPromise]);
        } catch (err) {
          user = null;
        }
      }

      if (!user) {
        req.user = decoded;
      } else {
        req.user = user;
      }

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user ? req.user.role : 'UNKNOWN';
    const isAllowed = roles.includes(userRole) || (roles.includes('ADMIN') && userRole === 'SUPER_ADMIN');
    if (!req.user || !isAllowed) {
      return res.status(403).json({
        success: false,
        message: `Role '${userRole}' is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
