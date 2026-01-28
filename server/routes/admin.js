const express = require('express');
const Application = require('../models/Application');
const User = require('../models/User');
const Student = require('../models/Student');
const Program = require('../models/Program');
const Subject = require('../models/Subject');
const Inquiry = require('../models/Inquiry');
const Payment = require('../models/Payment'); // Add this import
const Payment = require('../models/Payment'); // Add this import
const Settings = require('../models/Settings');
const multer = require('multer');
const { stringify } = require('csv-stringify/sync');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const upload = multer({ storage: multer.memoryStorage() });
const { generatePDF } = require('../utils/pdfGenerator');
const { protect, restrictTo } = require('../middleware/auth');
const router = express.Router();

// All routes protected and only for admins
router.use(protect);
router.use(restrictTo('admin'));

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments();
    const pendingApplications = await Application.countDocuments({ status: 'pending' });
    const acceptedApplications = await Application.countDocuments({ status: 'accepted' });
    const rejectedApplications = await Application.countDocuments({ status: 'rejected' });

    res.json({
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get comprehensive dashboard data with caching
router.get('/dashboard', async (req, res) => {
  try {
    // Basic stats
    const totalApplications = await Application.countDocuments();
    const pendingApplications = await Application.countDocuments({ status: 'pending' });
    const acceptedApplications = await Application.countDocuments({ status: 'accepted' });
    const rejectedApplications = await Application.countDocuments({ status: 'rejected' });
    const reviewApplications = await Application.countDocuments({ status: 'under-review' });

    // Student stats
    const totalStudents = await Student.countDocuments();
    const activeStudents = await Student.countDocuments({ isActive: true });
    const verifiedStudents = await Student.countDocuments({ isEmailVerified: true });

    // Program stats
    const totalPrograms = await Program.countDocuments();
    const activePrograms = await Program.countDocuments({ isActive: true });

    // Payment stats
    const totalPayments = await Payment.countDocuments();
    const successfulPayments = await Payment.countDocuments({ status: 'success' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Inquiry stats
    const totalInquiries = await Inquiry.countDocuments();
    const pendingInquiries = await Inquiry.countDocuments({ status: 'pending' });

    // Recent applications (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentApplications = await Application.countDocuments({
      applicationDate: { $gte: sevenDaysAgo }
    });

    // Program popularity
    const programStats = await Application.aggregate([
      { $unwind: '$programChoices' },
      {
        $group: {
          _id: '$programChoices',
          count: { $sum: 1 },
          accepted: {
            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // State-wise distribution
    const stateStats = await Application.aggregate([
      {
        $group: {
          _id: '$stateOfOrigin',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Recent activity
    const recentActivities = await Application.find()
      .sort({ applicationDate: -1 })
      .limit(5)
      .select('surname otherNames programChoices status applicationDate');

    // Fee statistics
    const applicationFees = await Payment.countDocuments({
      status: 'success',
      'metadata.feeType': 'application'
    });

    const registrationFees = await Payment.countDocuments({
      status: 'success',
      'metadata.feeType': 'registration'
    });

    res.json({
      status: 'success',
      data: {
        overview: {
          totalApplications,
          pendingApplications,
          acceptedApplications,
          rejectedApplications,
          reviewApplications,
          totalStudents,
          activeStudents,
          verifiedStudents,
          totalPrograms,
          activePrograms,
          totalPayments,
          successfulPayments,
          totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
          totalInquiries,
          pendingInquiries,
          recentApplications,
          applicationFees,
          registrationFees
        },
        charts: {
          programStats,
          stateStats
        },
        recentActivities
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
});

// Get all users (for admin management)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new user
router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    user.password = undefined; // Remove password from response
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update user
router.patch('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Settings management
router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.getOrCreate();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/settings', async (req, res) => {
  try {
    // Don't allow updating paystack secret key through API for security
    // Only allow updating publicKey through the API
    if (req.body.paystackConfig && req.body.paystackConfig.secretKey) {
      delete req.body.paystackConfig.secretKey;
    }

    const settings = await Settings.findOneAndUpdate(
      {},
      req.body,
      { new: true, upsert: true }
    );
    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Special endpoint for updating Paystack secret key (more secure)
router.patch('/settings/paystack-secret', async (req, res) => {
  try {
    const { secretKey } = req.body;

    if (!secretKey) {
      return res.status(400).json({ message: 'Secret key is required' });
    }

    const settings = await Settings.findOneAndUpdate(
      {},
      { 'paystackConfig.secretKey': secretKey },
      { new: true, upsert: true }
    );
    res.json({ message: 'Paystack secret key updated successfully', settings });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Special endpoint for updating JWT secrets (more secure)
router.patch('/settings/jwt-secrets', async (req, res) => {
  try {
    const { jwtSecret, jwtAdminSecret } = req.body;

    // Validate that at least one secret is provided
    if (!jwtSecret && !jwtAdminSecret) {
      return res.status(400).json({ message: 'At least one JWT secret is required' });
    }

    // Prepare update object
    const updateObj = {};
    if (jwtSecret) {
      updateObj['securityConfig.jwtSecret'] = jwtSecret;
    }
    if (jwtAdminSecret) {
      updateObj['securityConfig.jwtAdminSecret'] = jwtAdminSecret;
    }

    const settings = await Settings.findOneAndUpdate(
      {},
      updateObj,
      { new: true, upsert: true }
    );
    res.json({ message: 'JWT secrets updated successfully', settings });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Export applications to CSV
router.post('/applications/export', async (req, res) => {
  try {
    const applications = await Application.find().lean();

    const flatApplications = applications.map(app => {
      // Flatten exam results
      let examResults = '';
      if (app.examinationResults && app.examinationResults.length > 0) {
        examResults = app.examinationResults.map(r => `${r.subject}:${r.grade}`).join('; ');
      }

      // Flatten program choices
      let programs = '';
      if (app.programChoices && app.programChoices.length > 0) {
        programs = app.programChoices.join(', ');
      }

      return {
        _id: app._id.toString(),
        surname: app.surname,
        otherNames: app.otherNames,
        email: app.email,
        phone: app.phone,
        status: app.status,
        assignedProgram: app.assignedProgram || '',
        programChoices: programs,
        stateOfOrigin: app.stateOfOrigin,
        lgaOfOrigin: app.lgaOfOrigin,
        applicationDate: app.applicationDate ? new Date(app.applicationDate).toISOString() : '',
        paymentStatus: app.paymentStatus,
        examResults: examResults
      };
    });

    const csvData = stringify(flatApplications, {
      header: true,
      columns: [
        '_id', 'surname', 'otherNames', 'email', 'phone', 'status',
        'assignedProgram', 'programChoices', 'stateOfOrigin', 'lgaOfOrigin',
        'applicationDate', 'paymentStatus', 'examResults'
      ]
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="macohst_applications_export.csv"');
    res.send(csvData);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Import applications from CSV
router.post('/applications/import', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileContent = req.file.buffer.toString();
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true
    });

    let created = 0;
    let updated = 0;
    let errors = 0;

    for (const record of records) {
      try {
        // Basic validation
        if (!record.email || !record.surname) {
          errors++;
          continue; // Skip invalid records
        }

        // Try to find existing application
        let application = await Application.findOne({ email: record.email.toLowerCase() });

        if (application) {
          // Update existing
          // Only update specific fields if needed, or update all?
          // For now, let's update status and assignedProgram if provided
          if (record.status) application.status = record.status;
          if (record.assignedProgram) application.assignedProgram = record.assignedProgram;

          await application.save();
          updated++;
        } else {
          // Create new
          // We need mock data for required fields if they are missing in CSV
          const newApp = new Application({
            surname: record.surname,
            otherNames: record.otherNames || 'Unknown',
            email: record.email,
            phone: record.phone || '00000000000',
            stateOfOrigin: record.stateOfOrigin || 'Unknown',
            lgaOfOrigin: record.lgaOfOrigin || 'Unknown',
            permanentAddress: record.permanentAddress || 'Unknown',
            nextOfKin: 'Unknown',
            nextOfKinPhone: '00000000000',
            nextOfKinAddress: 'Unknown',
            dateOfBirth: new Date(), // Default
            maritalStatus: 'Single',
            programChoices: record.programChoices ? record.programChoices.split(',').map(s => s.trim()) : [],
            status: record.status || 'pending',
            paymentStatus: record.paymentStatus || 'pending'
          });

          await newApp.save();
          created++;
        }
      } catch (err) {
        console.error('Row import error:', err);
        errors++;
      }
    }

    res.json({
      message: 'Import processing completed',
      details: {
        total: records.length,
        created,
        updated,
        errors
      }
    });

  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Generate Admission Letter
router.get('/applications/:id/letter', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.status !== 'accepted' || !application.assignedProgram) {
      return res.status(400).json({
        message: 'Admission letter can only be generated for accepted applications with an assigned program.'
      });
    }

    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    const academicSession = `${currentYear}/${nextYear}`;

    // Prepare data for template
    const templateData = {
      surname: application.surname.toUpperCase(),
      name: `${application.surname} ${application.otherNames}`,
      address: application.permanentAddress,
      phone: application.phone,
      program: application.assignedProgram,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      refNo: application._id.toString().slice(-6).toUpperCase(), // Use last 6 chars of ID
      year: currentYear,
      academicSession: academicSession
    };

    const pdfBuffer = await generatePDF('admission_letter', templateData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Admission_Letter_${application.surname}.pdf"`);
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Letter generation error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;