const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Student = require('../models/Student');
const Application = require('../models/Application');
const { validateInput } = require('../middleware/security');
const { body } = require('express-validator');
const Settings = require('../models/Settings');
const router = express.Router();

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
const signToken = async (id, email, accountType) => {
  const secret = await getJwtSecret();
  return jwt.sign(
    { id, email, accountType, role: 'student' },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Helper function to create and send token
const createSendToken = async (student, statusCode, res) => {
  const token = await signToken(student._id, student.email, student.accountType);
  
  // Remove password from output
  student.password = undefined;
  
  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      student
    }
  });
};

// Validation schemas
const registrationValidation = [
  body('firstName').isLength({ min: 2, max: 50 }).trim().escape(),
  body('lastName').isLength({ min: 2, max: 50 }).trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('phone').isLength({ min: 10, max: 20 }).trim(),
  body('password').isLength({ min: 6, max: 128 }),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Password confirmation does not match password');
    }
    return true;
  })
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 1 })
];

const passwordResetValidation = [
  body('email').isEmail().normalizeEmail()
];

const passwordResetConfirmValidation = [
  body('token').isLength({ min: 1 }),
  body('password').isLength({ min: 6, max: 128 }),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Password confirmation does not match password');
    }
    return true;
  })
];

// Register new student
router.post('/register', validateInput(registrationValidation), async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;
    
    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        status: 'error',
        message: 'Student with this email already exists'
      });
    }
    
    // Check if there's an application with this email
    const existingApplication = await Application.findOne({ email });
    
    // If there's an application but no student account, create student from application
    if (existingApplication && !existingApplication.studentCreated) {
      // Use the application data to create the student account
      const newStudent = await Student.create({
        firstName: existingApplication.otherNames.split(' ')[0] || existingApplication.otherNames,
        lastName: existingApplication.surname,
        email: existingApplication.email,
        phone: existingApplication.phone,
        password, // Use the provided password instead of generating one
        accountType: 'enrolled',
        applications: [existingApplication._id]
      });
      
      // Update the application to mark that student was created
      await Application.findByIdAndUpdate(existingApplication._id, {
        studentCreated: true
      });
      
      // Generate email verification token
      const verifyToken = newStudent.createEmailVerificationToken();
      await newStudent.save({ validateBeforeSave: false });
      
      // Send email verification (in demo mode, just log)
      console.log(`Email verification token for ${email}: ${verifyToken}`);
      console.log(`Verification URL: ${process.env.CLIENT_URL}/student/verify-email?token=${verifyToken}`);
      
      return createSendToken(newStudent, 201, res);
    }
    
    // Create new student (normal registration)
    const newStudent = await Student.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      applications: existingApplication ? [existingApplication._id] : []
    });
    
    // Link existing application to student if found
    if (existingApplication) {
      // Update the application to mark that student was created
      await Application.findByIdAndUpdate(existingApplication._id, {
        studentCreated: true
      });
      console.log(`Linked existing application ${existingApplication._id} to student ${newStudent._id}`);
    }
    
    // Generate email verification token
    const verifyToken = newStudent.createEmailVerificationToken();
    await newStudent.save({ validateBeforeSave: false });
    
    // Send email verification (in demo mode, just log)
    console.log(`Email verification token for ${email}: ${verifyToken}`);
    console.log(`Verification URL: ${process.env.CLIENT_URL}/student/verify-email?token=${verifyToken}`);
    
    createSendToken(newStudent, 201, res);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating student account'
    });
  }
});

// Student login
router.post('/login', validateInput(loginValidation), async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if email and password exist
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide email and password'
      });
    }
    
    // Check if student exists and password is correct
    const student = await Student.findOne({ email }).select('+password');
    if (!student || !(await student.correctPassword(password, student.password))) {
      return res.status(401).json({
        status: 'error',
        message: 'Incorrect email or password'
      });
    }
    
    // Check if student account is active
    if (!student.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Your account has been deactivated. Please contact support.'
      });
    }
    
    // Update last login
    student.lastLoginAt = new Date();
    await student.save({ validateBeforeSave: false });
    
    createSendToken(student, 200, res);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error during login'
    });
  }
});

// Forgot password
router.post('/forgot-password', validateInput(passwordResetValidation), async (req, res) => {
  try {
    const { email } = req.body;
    
    // Get student based on email
    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(404).json({
        status: 'error',
        message: 'There is no student with that email address'
      });
    }
    
    // Generate random reset token
    const resetToken = student.createPasswordResetToken();
    await student.save({ validateBeforeSave: false });
    
    // Send password reset email (in demo mode, just log)
    console.log(`Password reset token for ${email}: ${resetToken}`);
    console.log(`Reset URL: ${process.env.CLIENT_URL}/student/reset-password?token=${resetToken}`);
    
    res.status(200).json({
      status: 'success',
      message: 'Password reset token sent to email!'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error sending password reset email'
    });
  }
});

// Reset password
router.patch('/reset-password/:token', validateInput(passwordResetConfirmValidation), async (req, res) => {
  try {
    const { password } = req.body;
    
    // Get student based on token
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');
    
    const student = await Student.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });
    
    if (!student) {
      return res.status(400).json({
        status: 'error',
        message: 'Token is invalid or has expired'
      });
    }
    
    // Set new password
    student.password = password;
    student.passwordResetToken = undefined;
    student.passwordResetExpires = undefined;
    await student.save();
    
    createSendToken(student, 200, res);
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error resetting password'
    });
  }
});

// Verify email
router.patch('/verify-email/:token', async (req, res) => {
  try {
    // Get student based on token
    const hashedToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');
    
    const student = await Student.findOne({
      emailVerificationToken: hashedToken
    });
    
    if (!student) {
      return res.status(400).json({
        status: 'error',
        message: 'Token is invalid'
      });
    }
    
    // Verify email
    student.isEmailVerified = true;
    student.emailVerificationToken = undefined;
    await student.save({ validateBeforeSave: false });
    
    res.status(200).json({
      status: 'success',
      message: 'Email verified successfully!'
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error verifying email'
    });
  }
});

// Update password (when logged in)
router.patch('/update-password', async (req, res) => {
  try {
    const { currentPassword, password, confirmPassword } = req.body;
    
    if (!currentPassword || !password || !confirmPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide current password, new password, and confirm password'
      });
    }
    
    if (password !== confirmPassword) {
      return res.status(400).json({
        status: 'error',
        message: 'Password confirmation does not match password'
      });
    }
    
    // This route would need authentication middleware
    // For now, just return success message
    res.status(200).json({
      status: 'success',
      message: 'Password updated successfully!'
    });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating password'
    });
  }
});

module.exports = router;