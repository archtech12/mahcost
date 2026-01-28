const express = require('express');
const Inquiry = require('../models/Inquiry');
const { validateInput, contactValidation } = require('../middleware/security');
const emailService = require('../services/emailService');
const router = express.Router();

// Create new inquiry with email notifications
router.post('/', validateInput(contactValidation), async (req, res) => {
  try {
    const inquiry = new Inquiry(req.body);
    const savedInquiry = await inquiry.save();
    
    // Send email notification to admins
    try {
      await emailService.sendNewInquiryNotification(savedInquiry);
      console.log('✅ Inquiry notification sent to admins');
    } catch (emailError) {
      console.warn('⚠️ Failed to send inquiry notification:', emailError.message);
    }
    
    res.status(201).json({
      message: 'Inquiry received successfully! We will contact you shortly.',
      inquiry: savedInquiry
    });
  } catch (error) {
    console.error('Inquiry submission error:', error);
    res.status(400).json({ 
      message: 'Failed to submit inquiry. Please try again.',
      error: error.message 
    });
  }
});

// Get all inquiries (admin only)
router.get('/', async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ date: -1 });
    res.json(inquiries);
  } catch (error) {
    console.error('Error fetching inquiries:', error);
    res.status(500).json({ 
      message: 'Failed to fetch inquiries',
      error: error.message 
    });
  }
});

// Get single inquiry
router.get('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    res.json(inquiry);
  } catch (error) {
    console.error('Error fetching inquiry:', error);
    res.status(500).json({ 
      message: 'Failed to fetch inquiry',
      error: error.message 
    });
  }
});

// Update inquiry status
router.patch('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    
    res.json({
      message: 'Inquiry status updated successfully',
      inquiry
    });
  } catch (error) {
    console.error('Error updating inquiry:', error);
    res.status(400).json({ 
      message: 'Failed to update inquiry status',
      error: error.message 
    });
  }
});

// Delete inquiry
router.delete('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    
    res.json({ message: 'Inquiry deleted successfully' });
  } catch (error) {
    console.error('Error deleting inquiry:', error);
    res.status(500).json({ 
      message: 'Failed to delete inquiry',
      error: error.message 
    });
  }
});

module.exports = router;