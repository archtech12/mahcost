const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Settings = require('../models/Settings');

// Helper function to get JWT secret
const getJwtSecret = async () => {
  try {
    const settings = await Settings.getOrCreate();
    if (settings.securityConfig && settings.securityConfig.jwtSecret) {
      return settings.securityConfig.jwtSecret;
    }
  } catch (error) {
    console.error('Error getting JWT secret from settings:', error);
  }
  
  // Fallback to environment variable
  return process.env.JWT_SECRET;
};

// Helper function to generate JWT token
const signToken = async (id, email, accountType, role = 'student') => {
  // Use different secrets based on role
  const secret = role === 'student' 
    ? await getJwtSecret()
    : process.env.JWT_ADMIN_SECRET;

  return jwt.sign(
    { id, email, accountType, role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Protect student routes
exports.protectStudent = async (req, res, next) => {
  try {
    // Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'You are not logged in! Please log in to access this resource.'
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, await getJwtSecret());
    } catch (err) {
      if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid token. Please log in again!'
        });
      } else if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          status: 'error',
          message: 'Your token has expired! Please log in again.'
        });
      }
      throw err; // Re-throw if it's another type of error
    }

    // Check if student still exists
    const currentStudent = await Student.findById(decoded.id);
    if (!currentStudent) {
      return res.status(401).json({
        status: 'error',
        message: 'The student belonging to this token no longer exists.'
      });
    }

    // Check if student is active
    if (!currentStudent.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    // Grant access to protected route
    req.student = currentStudent;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token. Please log in again!'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Your token has expired! Please log in again.'
      });
    }

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during authentication'
    });
  }
};

// Authorize student account types
exports.authorizeAccountType = (...accountTypes) => {
  return (req, res, next) => {
    if (!accountTypes.includes(req.student.accountType)) {
      return res.status(403).json({
        status: 'error',
        message: `Your account type (${req.student.accountType}) does not have permission to perform this action.`
      });
    }
    next();
  };
};

// Check if email is verified
exports.requireEmailVerification = (req, res, next) => {
  if (!req.student.isEmailVerified) {
    return res.status(403).json({
      status: 'error',
      message: 'Please verify your email address to access this resource.',
      needsEmailVerification: true
    });
  }
  next();
};

// General authentication middleware (supports both admin and student)
exports.authenticate = async (req, res, next) => {
  try {
    // Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'You are not logged in! Please log in to access this resource.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, await getJwtSecret());

    // Check user type and get appropriate user
    let currentUser;
    if (decoded.role === 'student') {
      // Verify student token with student secret
      decoded = jwt.verify(token, await getJwtSecret());
      currentUser = await Student.findById(decoded.id);
      if (!currentUser) {
        return res.status(401).json({
          status: 'error',
          message: 'The student belonging to this token no longer exists.'
        });
      }
      req.student = currentUser;
      req.userType = 'student';
    } else if (decoded.role === 'admin' || decoded.role === 'moderator') {
      // Verify admin token with admin secret
      const adminSecret = process.env.JWT_ADMIN_SECRET;
      decoded = jwt.verify(token, adminSecret);
      const User = require('../models/User');
      currentUser = await User.findById(decoded.id);
      if (!currentUser) {
        return res.status(401).json({
          status: 'error',
          message: 'The user belonging to this token no longer exists.'
        });
      }
      req.user = currentUser;
      req.userType = 'admin';
    } else {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid user role.'
      });
    }

    // Check if user is active
    if (!currentUser.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Your account has been deactivated. Please contact support.'
      });
    }

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token. Please log in again!'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Your token has expired! Please log in again.'
      });
    }

    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong during authentication'
    });
  }
};

// Verify student token without requiring login (for public endpoints)
exports.verifyStudentToken = async (req, res, next) => {
  try {
    // Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(200).json({
        status: 'success',
        message: 'Token verification endpoint',
        authenticated: false
      });
    }

    // Verify token
    const decoded = jwt.verify(token, await getJwtSecret());

    // Check if token is for a student
    if (decoded.role !== 'student') {
      return res.status(200).json({
        status: 'success',
        message: 'Token verification endpoint',
        authenticated: false
      });
    }

    // Check if student still exists
    const currentStudent = await Student.findById(decoded.id);
    if (!currentStudent || !currentStudent.isActive) {
      return res.status(200).json({
        status: 'success',
        message: 'Token verification endpoint',
        authenticated: false
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Token is valid',
      authenticated: true,
      student: {
        id: currentStudent._id,
        firstName: currentStudent.firstName,
        lastName: currentStudent.lastName,
        email: currentStudent.email,
        accountType: currentStudent.accountType,
        isEmailVerified: currentStudent.isEmailVerified
      }
    });
  } catch (error) {
    res.status(200).json({
      status: 'success',
      message: 'Token verification endpoint',
      authenticated: false
    });
  }
};