const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cors = require('cors');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

// Enhanced API rate limiter (production settings)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 1000 : 500, // 1000 requests in production, 500 in development
  message: {
    status: 'error',
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Add logging for rate limiting
  handler: (req, res, next) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({
      status: 'error',
      message: 'Too many requests from this IP, please try again later.'
    });
  }
});

// Enhanced auth rate limiter (production settings)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 50, // 100 auth requests in production, 50 in development
  message: {
    status: 'error',
    message: 'Too many login attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Add logging for auth rate limiting
  handler: (req, res, next) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({
      status: 'error',
      message: 'Too many login attempts, please try again later.'
    });
  }
});

// Enhanced contact form rate limiter (production settings)
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 10 : 3, // 10 contact requests in production, 3 in development
  message: {
    status: 'error',
    message: 'Too many contact form submissions, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Add logging for contact rate limiting
  handler: (req, res, next) => {
    logger.warn(`Contact rate limit exceeded for IP: ${req.ip} on ${req.originalUrl}`);
    res.status(429).json({
      status: 'error',
      message: 'Too many contact form submissions, please try again later.'
    });
  }
});

// Enhanced helmet configuration for better security
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.paystack.co", "https://macohst.edu.ng", "https://awufking.com.ng", "http://localhost:5173"],
      fontSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'", "https://*.paystack.co"],
    },
  },
  crossOriginEmbedderPolicy: false,
});

// Enhanced MongoDB sanitize
const mongoSanitizeConfig = mongoSanitize({
  allowDots: false,
  replaceWith: '_',
});

// Security logger middleware
const securityLogger = (req, res, next) => {
  logger.info(`[SECURITY] IP: ${req.ip} - ${req.method} ${req.originalUrl} - UA: ${req.get('User-Agent')}`);
  next();
};

// Validation rules
const loginValidation = [
  body('username').isLength({ min: 1 }).trim().escape(),
  body('password').isLength({ min: 1 })
];

const contactValidation = [
  body('name').isLength({ min: 2, max: 50 }).trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('phone').optional().isLength({ min: 10, max: 20 }).trim(),
  body('subject').isLength({ min: 3, max: 100 }).trim().escape(),
  body('message').isLength({ min: 10, max: 1000 }).trim().escape()
];

// Validation middleware
const validateInput = (validations) => {
  // Handle case where validations is undefined or not an array
  if (!validations || !Array.isArray(validations)) {
    return (req, res, next) => next();
  }
  
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Validation failed', { errors: errors.array(), url: req.originalUrl });
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    
    next();
  };
};

// Enhanced error handler for security issues
const securityErrorHandler = (err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    logger.warn('CSRF token tampering detected', { ip: req.ip, url: req.originalUrl });
    return res.status(403).json({
      status: 'error',
      message: 'Form tampered with'
    });
  }
  
  // Handle rate limit errors
  if (err.statusCode === 429) {
    logger.warn('Rate limit error', { ip: req.ip, url: req.originalUrl });
    return res.status(429).json({
      status: 'error',
      message: 'Too many requests. Please try again later.'
    });
  }
  
  logger.error('Security error', { error: err.message, stack: err.stack });
  next(err);
};

module.exports = {
  apiLimiter,
  authLimiter,
  contactLimiter,
  helmetConfig,
  mongoSanitize: mongoSanitizeConfig,
  securityLogger,
  securityErrorHandler,
  validateInput,
  loginValidation,
  contactValidation
};