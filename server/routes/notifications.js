const express = require('express');
const Application = require('../models/Application');
const User = require('../models/User');
const emailService = require('../services/emailService');
const router = express.Router();

// Get admin emails for notifications
const getAdminEmails = async () => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true });
    return admins.map(admin => admin.email).filter(email => email);
  } catch (error) {
    console.error('Error fetching admin emails:', error);
    return [];
  }
};

// Send test email
router.post('/test-email', async (req, res) => {
  try {
    const { to, type } = req.body;
    
    if (type === 'admin') {
      const testApplication = {
        surname: 'Test',
        otherNames: 'Applicant',
        programChoices: ['Community Health Extension Worker (CHEW)'],
        stateOfOrigin: 'Test State',
        applicationDate: new Date(),
        _id: 'test123'
      };
      
      await emailService.sendNewApplicationNotification(testApplication, [to]);
      res.json({ message: 'Test admin notification sent successfully' });
    } else {
      const testApplication = {
        surname: 'Test',
        otherNames: 'Applicant',
        programChoices: ['Community Health Extension Worker (CHEW)'],
        status: 'accepted',
        applicationDate: new Date(),
        _id: 'test123'
      };
      
      await emailService.sendApplicationStatusUpdate(testApplication, to);
      res.json({ message: 'Test status update sent successfully' });
    }
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ message: 'Error sending test email' });
  }
});

// Manual trigger for application notification
router.post('/notify-admin/:applicationId', async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    const adminEmails = await getAdminEmails();
    if (adminEmails.length > 0) {
      await emailService.sendNewApplicationNotification(application, adminEmails);
      res.json({ message: 'Notification sent to admins' });
    } else {
      res.json({ message: 'No admin emails found' });
    }
  } catch (error) {
    console.error('Error sending admin notification:', error);
    res.status(500).json({ message: 'Error sending notification' });
  }
});

// Manual trigger for status update
router.post('/notify-applicant/:applicationId', async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    if (!application.email) {
      return res.status(400).json({ message: 'Application has no email address' });
    }
    
    await emailService.sendApplicationStatusUpdate(application, application.email);
    res.json({ message: 'Status update sent to applicant' });
  } catch (error) {
    console.error('Error sending status update:', error);
    res.status(500).json({ message: 'Error sending status update' });
  }
});

module.exports = router;