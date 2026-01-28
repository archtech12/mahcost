const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Settings = require('../models/Settings');

// Helper function to get JWT secret based on user role
const getJwtSecret = async (role) => {
  try {
    const settings = await Settings.getOrCreate();
    if (settings.securityConfig) {
      if (role === 'admin' || role === 'moderator') {
        // Use the database secret, fallback to env, then to default
        return settings.securityConfig.jwtAdminSecret || 
               process.env.JWT_ADMIN_SECRET || 
               'macohst_admin_jwt_secret_2025_very_secure_minimum_32_chars';
      } else {
        // Use the database secret, fallback to env, then to default
        return settings.securityConfig.jwtSecret || 
               process.env.JWT_SECRET || 
               'macohst_jwt_secret_key_2025_very_secure_minimum_32_chars';
      }
    }
  } catch (error) {
    console.error('Error getting JWT secret from settings:', error);
  }
  
  // Fallback chain
  if (role === 'admin' || role === 'moderator') {
    return process.env.JWT_ADMIN_SECRET || 'macohst_admin_jwt_secret_2025_very_secure_minimum_32_chars';
  }
  return process.env.JWT_SECRET || 'macohst_jwt_secret_key_2025_very_secure_minimum_32_chars';
};

// Protect routes
exports.protect = async (req, res, next) => {
  try {
    // Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'You are not logged in! Please log in to access this resource.' });
    }

    // Get appropriate secret based on token content
    let decoded;
    let secretUsed = '';
    
    try {
      // Try with admin secret first
      const adminSecret = await getJwtSecret('admin');
      secretUsed = 'admin';
      decoded = jwt.verify(token, adminSecret);
    } catch (adminError) {
      try {
        // If that fails, try with user secret
        const userSecret = await getJwtSecret('user');
        secretUsed = 'user';
        decoded = jwt.verify(token, userSecret);
      } catch (userError) {
        console.error('Token verification failed with both secrets');
        console.error('Admin secret used:', await getJwtSecret('admin'));
        console.error('User secret used:', await getJwtSecret('user'));
        return res.status(401).json({ message: 'Invalid token. Please log in again!' });
      }
    }

    // Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return res.status(401).json({ message: 'The user belonging to this token no longer exists.' });
    }

    // Check if user is active
    if (!currentUser.isActive) {
      return res.status(401).json({ message: 'Your account has been deactivated. Please contact support.' });
    }

    // Grant access to protected route
    req.user = currentUser;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token. Please log in again!' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your token has expired! Please log in again.' });
    }

    return res.status(500).json({ message: 'Something went wrong during authentication' });
  }
};

// Restrict to certain roles
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    // Debug logging
    console.log('User role:', req.user?.role);
    console.log('Required roles:', roles);
    
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required role: ${roles.join(' or ')}, your role: ${req.user.role}` 
      });
    }
    next();
  };
};