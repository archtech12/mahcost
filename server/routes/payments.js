const express = require('express');
const Payment = require('../models/Payment');
const Application = require('../models/Application');
const Fee = require('../models/Fee'); // Add this import
const Settings = require('../models/Settings');

const paystackService = require('../services/paystackService');
const { protect } = require('../middleware/auth');
const router = express.Router();

// Public: Get current fee settings (application and registration)
router.get('/fees', async (req, res) => {
  try {
    const settings = await Settings.getOrCreate();
    // Prefer Fee records to allow enabling/disabling fees from Admin
    let activeApplicationFee = await Fee.findOne({ type: 'application', isActive: true, program: null });
    if (!activeApplicationFee) {
      // Fall back to any active application fee (program-specific) if global not found
      activeApplicationFee = await Fee.findOne({ type: 'application', isActive: true });
    }
    const activeRegistrationFee = await Fee.findOne({ type: 'registration', isActive: true, program: null, level: { $in: [null, 'all'] } });

    const applicationFeeAmount = activeApplicationFee ? activeApplicationFee.amount : (settings.applicationFee || 0);
    const registrationFeeAmount = activeRegistrationFee ? activeRegistrationFee.amount : (settings.registrationFee || 0);

    res.json({
      status: 'success',
      data: {
        applicationFee: applicationFeeAmount,
        applicationFeeActive: !!activeApplicationFee,
        registrationFee: registrationFeeAmount,
        registrationFeeActive: !!activeRegistrationFee,
      }
    });
  } catch (error) {
    console.error('Get fees error:', error);
    res.status(500).json({ status: 'error', message: 'Unable to load fees' });
  }
});

// Initialize payment for an application (existing route - keep for backward compatibility)
router.post('/initialize', async (req, res) => {
  try {
    const { applicationId, email } = req.body;

    if (!applicationId || !email) {
      return res.status(400).json({ 
        message: 'Application ID and email are required' 
      });
    }

    // Check if application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({ application: applicationId });
    if (existingPayment) {
      if (existingPayment.status === 'success') {
        return res.status(400).json({ 
          message: 'Payment already completed for this application' 
        });
      }
      
      // If pending payment exists, return the existing reference (consistent payload)
      const existingUrl = `https://checkout.paystack.com/${existingPayment.reference}`;
      return res.json({
        message: 'Existing payment reference',
        reference: existingPayment.reference,
        authorizationUrl: existingUrl,
        data: {
          authorization_url: existingUrl
        }
      });
    }

    // Generate unique reference
    const reference = `MACOHST_APP_${Date.now()}_${applicationId.toString().slice(-6)}`;
    // Use Settings for application fee
    const settings = await Settings.getOrCreate();
    const amount = settings.applicationFee || Number(process.env.PAYSTACK_APPLICATION_FEE) || 5000;

    // Check if Paystack service is configured
    if (!paystackService.isConfigured) {
      return res.status(500).json({ 
        message: 'Payment service is currently unavailable. Please contact the admissions office.' 
      });
    }

    // Initialize Paystack transaction
    const paymentResult = await paystackService.initializeTransaction(
      email,
      amount,
      reference,
      {
        application_id: applicationId,
        custom_fields: [
          {
            display_name: "Applicant Name",
            variable_name: "applicant_name",
            value: `${application.surname} ${application.otherNames}`
          },
          {
            display_name: "Program Choices",
            variable_name: "program_choices",
            value: application.programChoices.join(', ')
          },
          {
            display_name: "Number of Programs",
            variable_name: "number_of_programs",
            value: application.programChoices.length.toString()
          },
          {
            display_name: "Application Fee Description",
            variable_name: "fee_description",
            value: `Application fee for ${application.programChoices.length} program choice(s)`
          }
        ]
      }
    );

    if (!paymentResult.success) {
      return res.status(500).json({ 
        message: 'Failed to initialize payment',
        error: paymentResult.error
      });
    }

    // Create payment record
    const payment = new Payment({
      application: applicationId,
      reference,
      amount,
      status: 'pending',
      paystackData: {
        authorization_url: paymentResult.data.authorization_url,
        access_code: paymentResult.data.access_code
      },
      metadata: {
        feeType: 'application',
        source: 'initialize',
        programsCount: application.programChoices?.length || 0,
      }
    });

    await payment.save();

    res.json({
      message: 'Payment initialized successfully',
      reference,
      authorizationUrl: paymentResult.data.authorization_url,
      data: {
        authorization_url: paymentResult.data.authorization_url,
        access_code: paymentResult.data.access_code
      }
    });
  } catch (error) {
    console.error('Payment initialization error:', error);
    res.status(500).json({ message: 'Internal server error: ' + error.message });
  }
});

// NEW: Initialize payment for any fee type (application, registration, etc.)
router.post('/initialize-fee', async (req, res) => {
  try {
    console.log('Initialize fee payment request received');
    console.log('Paystack service configured:', paystackService.isConfigured);
    
    const { feeId, studentId, email, metadata } = req.body;

    if (!feeId || !email) {
      return res.status(400).json({ 
        message: 'Fee ID and email are required' 
      });
    }

    // Check if fee exists and is active
    const fee = await Fee.findById(feeId);
    if (!fee || !fee.isActive) {
      return res.status(404).json({ message: 'Fee not found or not active' });
    }

    console.log('Fee found:', fee);
    
    // Check if payment already exists for this fee and student
    const existingPayment = await Payment.findOne({ 
      'metadata.feeId': feeId,
      'metadata.studentId': studentId
    });
    
    if (existingPayment) {
      if (existingPayment.status === 'success') {
        return res.status(400).json({ 
          message: 'Payment already completed for this fee' 
        });
      }
      
      // If pending payment exists, return the existing reference
      return res.json({
        message: 'Existing payment reference',
        reference: existingPayment.reference,
        authorizationUrl: `https://checkout.paystack.com/${existingPayment.reference}`
      });
    }

    // Check if Paystack service is configured
    console.log('Checking Paystack service configuration...');
    if (!paystackService.isConfigured) {
      console.log('Paystack service is not configured');
      return res.status(500).json({ 
        message: 'Payment service is currently unavailable. Please contact the admissions office.' 
      });
    }

    // Generate unique reference
    const reference = `MACOHST_${fee.type.toUpperCase()}_${Date.now()}_${feeId.toString().slice(-6)}`;

    // Initialize Paystack transaction
    console.log('Initializing Paystack transaction...');
    const paymentResult = await paystackService.initializeTransaction(
      email,
      fee.amount,
      reference,
      {
        fee_id: feeId,
        student_id: studentId,
        fee_type: fee.type,
        fee_name: fee.name,
        custom_fields: [
          {
            display_name: "Fee Type",
            variable_name: "fee_type",
            value: fee.type
          },
          {
            display_name: "Fee Name",
            variable_name: "fee_name",
            value: fee.name
          },
          {
            display_name: "Student ID",
            variable_name: "student_id",
            value: studentId || 'N/A'
          },
          ...(metadata ? Object.keys(metadata).map(key => ({
            display_name: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            variable_name: key,
            value: metadata[key]
          })) : [])
        ]
      }
    );

    if (!paymentResult.success) {
      console.log('Paystack initialization failed:', paymentResult.error);
      return res.status(500).json({ 
        message: 'Failed to initialize payment',
        error: paymentResult.error
      });
    }

    // Create payment record with fee metadata
    const payment = new Payment({
      reference,
      amount: fee.amount,
      status: 'pending',
      paystackData: {
        authorization_url: paymentResult.data.authorization_url,
        access_code: paymentResult.data.access_code
      },
      metadata: {
        feeId: feeId,
        studentId: studentId,
        feeType: fee.type,
        feeName: fee.name,
        ...metadata
      }
    });

    await payment.save();

    res.json({
      message: 'Payment initialized successfully',
      reference,
      authorizationUrl: paymentResult.data.authorization_url
    });
  } catch (error) {
    console.error('Fee payment initialization error:', error);
    res.status(500).json({ message: 'Internal server error: ' + error.message });
  }
});

// Verify payment (webhook and manual verification)
router.post('/verify', async (req, res) => {
  try {
    const { reference } = req.body;

    if (!reference) {
      return res.status(400).json({ message: 'Reference is required' });
    }

    // Verify with Paystack
    const verificationResult = await paystackService.verifyTransaction(reference);
    
    if (!verificationResult.success) {
      return res.status(400).json({ 
        message: 'Payment verification failed',
        error: verificationResult.error
      });
    }

    const paymentData = verificationResult.data;
    
    // Update payment record
    const payment = await Payment.findOne({ reference });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Check if payment was successful
    if (paymentData.status === 'success') {
      payment.status = 'success';
      payment.paystackData = paymentData;
      payment.paymentDate = new Date();
      
      await payment.save();
      
      // Update application status if this is an application payment
      if (payment.application) {
        const application = await Application.findById(payment.application);
        if (application) {
          // Update application status to under-review and payment status to paid
          application.status = 'under-review';
          application.paymentStatus = 'paid';
          
          // Add a note about the number of programs applied to
          if (!application.notes) {
            application.notes = `Application fee paid for ${application.programChoices.length} program choice(s)`;
          } else {
            application.notes += ` | Application fee paid for ${application.programChoices.length} program choice(s)`;
          }
          
          await application.save();
        }
      }
      // For fee payments, we could update student records here if needed
      // For example, mark registration as complete for registration fees

      return res.json({
        message: 'Payment verified successfully',
        status: 'success',
        payment
      });
    } else {
      payment.status = 'failed';
      payment.paystackData = paymentData;
      await payment.save();

      // Update application status if this is an application payment
      if (payment.application) {
        const application = await Application.findById(payment.application);
        if (application) {
          application.paymentStatus = 'failed';
          await application.save();
        }
      }

      return res.json({
        message: 'Payment failed',
        status: 'failed',
        payment
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Webhook endpoint for Paystack
router.post('/webhook', async (req, res) => {
  try {
    // Verify this is a legitimate request from Paystack
    const secretHash = process.env.PAYSTACK_SECRET_HASH;
    const signature = req.headers['x-paystack-signature'];
    
    // Only verify signature if secret hash is configured
    if (secretHash) {
      if (!signature) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      // Verify signature (in production, you should properly validate the signature)
      const crypto = require('crypto');
      const hash = crypto.createHmac('sha512', secretHash)
                        .update(JSON.stringify(req.body))
                        .digest('hex');
                        
      if (hash !== signature) {
        console.warn('Invalid Paystack webhook signature');
        return res.status(401).json({ message: 'Invalid signature' });
      }
    } else {
      console.warn('PAYSTACK_SECRET_HASH not configured - skipping webhook signature verification');
    }

    const event = req.body;
    
    // Handle charge.success event
    if (event.event === 'charge.success') {
      const { reference } = event.data;
      
      // Update payment status
      const payment = await Payment.findOne({ reference });
      if (payment && payment.status === 'pending') {
        payment.status = 'success';
        payment.paystackData = event.data;
        payment.paymentDate = new Date();
        await payment.save();
        
        // Update application status if this is an application payment
        if (payment.application) {
          const application = await Application.findById(payment.application);
          if (application) {
            // Update application status to under-review and payment status to paid
            application.status = 'under-review';
            application.paymentStatus = 'paid';
            
            // Add a note about the number of programs applied to
            if (!application.notes) {
              application.notes = `Application fee paid for ${application.programChoices.length} program choice(s)`;
            } else {
              application.notes += ` | Application fee paid for ${application.programChoices.length} program choice(s)`;
            }
            
            await application.save();
          }
        }
        // For fee payments, we could update student records here if needed
        
        console.log(`Payment ${reference} verified via webhook`);
      }
    }

    res.status(200).send('Webhook processed');
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Get payment status
router.get('/status/:reference', async (req, res) => {
  try {
    const { reference } = req.params;
    
    const payment = await Payment.findOne({ reference })
                              .populate('application', 'surname otherNames programChoices status');
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    res.json(payment);
  } catch (error) {
    console.error('Payment status check error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get payments for admin
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    const query = {};
    if (status) query.status = status;
    
    const payments = await Payment.find(query)
                                .populate('application', 'surname otherNames programChoices')
                                .sort({ createdAt: -1 })
                                .limit(limit * 1)
                                .skip((page - 1) * limit);
    
    const total = await Payment.countDocuments(query);
    
    res.json({
      payments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Payments fetch error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// NEW: Manually mark a payment as paid (for offline payments)
router.post('/mark-paid/:paymentId', protect, async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { notes } = req.body; // Optional notes from admin
    
    // Find the payment
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    // If already paid, return success
    if (payment.status === 'success') {
      return res.json({ 
        message: 'Payment already marked as paid',
        payment 
      });
    }
    
    // Update payment status to success
    payment.status = 'success';
    payment.paymentDate = new Date();
    
    // Add admin notes if provided
    if (notes) {
      payment.metadata.adminNotes = notes;
      payment.metadata.markedPaidBy = req.user.username; // Assuming req.user contains admin info
      payment.metadata.markedPaidAt = new Date();
    }
    
    await payment.save();
    
    // If this is an application payment, update the application status
    if (payment.application) {
      const application = await Application.findById(payment.application);
      if (application) {
        application.status = 'under-review';
        application.paymentStatus = 'paid';
        
        // Add note about manual payment
        const manualPaymentNote = `Payment marked as paid manually by admin${notes ? `: ${notes}` : ''}`;
        if (!application.notes) {
          application.notes = manualPaymentNote;
        } else {
          application.notes += ` | ${manualPaymentNote}`;
        }
        
        await application.save();
      }
    }
    
    // If this is a fee payment, we could update student records here if needed
    
    res.json({
      message: 'Payment marked as paid successfully',
      payment
    });
  } catch (error) {
    console.error('Mark payment as paid error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;