const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Settings = require('../models/Settings');
const { validateInput, loginValidation } = require('../middleware/security');
const router = express.Router();

// Helper function to get JWT secret based on token content
const getJwtSecret = async (role) => {
  try {
    const settings = await Settings.getOrCreate();
    if (settings.securityConfig) {
      if (role === 'admin' || role === 'moderator') {
        return settings.securityConfig.jwtAdminSecret || process.env.JWT_ADMIN_SECRET;
      } else {
        return settings.securityConfig.jwtSecret || process.env.JWT_SECRET;
      }
    }
  } catch (error) {
    console.error('Error getting JWT secret from settings:', error);
  }
  
  // Fallback to environment variables
  return (role === 'admin' || role === 'moderator') 
    ? process.env.JWT_ADMIN_SECRET 
    : process.env.JWT_SECRET;
};

// Login
router.post('/login', validateInput(loginValidation), async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Check if username and password exist
    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }
    
    // Check if user exists
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await user.correctPassword(password, user.password))) {
      return res.status(401).json({ message: 'Incorrect username or password' });
    }
    
    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }
    
    // Use the correct secret based on user role
    const secret = await getJwtSecret(user.role);

    // Set shorter expiration time for admin users (1 hour) vs regular users (7 days)
    const expiresIn = (user.role === 'admin' || user.role === 'moderator') 
      ? process.env.ADMIN_JWT_EXPIRES_IN || '1h' 
      : process.env.JWT_EXPIRES_IN || '7d';

    // Create token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      secret,
      { expiresIn }
    );
    
    // Remove password from output
    user.password = undefined;
    
    res.json({
      status: 'success',
      token,
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }
    
    // FIX: Securely verify token using database-stored secrets
    let decodedToken;
    try {
      // Try verifying with admin secret first
      decodedToken = jwt.verify(token, await getJwtSecret('admin'));
    } catch (adminError) {
      // If admin secret fails, try with the standard user secret
      try {
        decodedToken = jwt.verify(token, await getJwtSecret('user'));
      } catch (userError) {
        // If both fail, the token is invalid
        return res.status(401).json({ message: 'Invalid token' });
      }
    }
    
    const user = await User.findById(decodedToken.id);
    
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }
    
    res.json({
      status: 'success',
      user
    });
  } catch (error) {
    // Catch any other unexpected errors
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;