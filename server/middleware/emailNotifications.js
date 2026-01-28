const emailService = require('../services/emailService');
const User = require('../models/User');

const getAdminEmails = async () => {
  try {
    const admins = await User.find({ 
      role: 'admin', 
      isActive: true,
      email: { $exists: true, $ne: null } 
    }).select('email');
    
    return admins.map(admin => admin.email).filter(email => 
      email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
  } catch (error) {
    console.error('Error fetching admin emails:', error.message);
    return [];
  }
};

// Middleware to send email notification after application creation
const notifyNewApplication = async (req, res, next) => {
  try {
    // Store the original json method
    const originalJson = res.json;
    
    // Override res.json to send email after response is sent
    res.json = function(data) {
      originalJson.call(this, data);
      
      // Send email in background (non-blocking)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        setTimeout(async () => {
          try {
            const adminEmails = await getAdminEmails();
            if (adminEmails.length > 0 && data && data._id) {
              // Check if the email service method exists before calling it
              if (emailService && typeof emailService.sendNewApplicationNotification === 'function') {
                await emailService.sendNewApplicationNotification(data, adminEmails);
              } else {
                console.log('📧 Email service not available for application notification');
              }
            }
          } catch (emailError) {
            console.error('Background email error (non-critical):', emailError.message);
          }
        }, 100); // Short delay to ensure response is sent first
      }
    };
    
    next();
  } catch (error) {
    console.error('Notification middleware error:', error.message);
    next(); // Continue without notifications
  }
};

// Middleware to send status update email
const notifyStatusUpdate = async (req, res, next) => {
  try {
    const originalJson = res.json;
    
    res.json = function(data) {
      originalJson.call(this, data);
      
      if (res.statusCode >= 200 && res.statusCode < 300 && data && data.email) {
        setTimeout(async () => {
          try {
            // Check if the email service method exists before calling it
            if (emailService && typeof emailService.sendApplicationStatusUpdate === 'function') {
              await emailService.sendApplicationStatusUpdate(data, data.email);
            } else {
              console.log('📧 Email service not available for status update notification');
            }
          } catch (emailError) {
            console.error('Background status email error:', emailError.message);
          }
        }, 100);
      }
    };
    
    next();
  } catch (error) {
    console.error('Status notification middleware error:', error.message);
    next();
  }
};

module.exports = { notifyNewApplication, notifyStatusUpdate };