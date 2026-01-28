const express = require('express');
const mongoose = require('mongoose');
const { protectStudent, requireEmailVerification } = require('../middleware/studentAuth');
const Student = require('../models/Student');
const Application = require('../models/Application');
const Payment = require('../models/Payment');
const Subject = require('../models/Subject'); // Add this import
const Course = require('../models/Subject'); // Course is now Subject model
const Fee = require('../models/Fee'); // Add Fee model
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// All routes are protected and require student authentication
router.use(protectStudent);

// Multer configuration for file uploads - Enhanced with better file type handling
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/student-documents');
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      try {
        fs.mkdirSync(uploadPath, { recursive: true });
      } catch (err) {
        console.error('Error creating upload directory:', err);
        return cb(new Error('Failed to create upload directory'));
      }
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    try {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const studentPart = (req.student && req.student._id) ? req.student._id.toString() : 'anon';
      const finalName = `${studentPart}-${uniqueSuffix}${path.extname(file.originalname)}`;
      cb(null, finalName);
    } catch (e) {
      cb(e);
    }
  }
});

// Enhanced file filter with more supported file types
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    // Do not throw an error here; just mark validation failure
    req.fileValidationError = 'Invalid file type. Supported formats: PDF, Word documents, Excel spreadsheets, images, and text files.';
    cb(null, false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // Increased to 10MB limit
  }
});

// Drop an enrolled subject
router.delete('/courses/:subjectId', async (req, res) => {
  try {
    const student = req.student;
    const { subjectId } = req.params;

    // Find enrollment
    const enrollment = student.enrolledCourses.find(
      (e) => e.courseId.toString() === subjectId
    );
    if (!enrollment) {
      return res.status(404).json({ status: 'error', message: 'Not enrolled in this subject' });
    }

    // Only allow drop when level is above 100 (carryover/add-drop policy)
    const levelNum = parseInt(enrollment.level || '100', 10);
    if (isNaN(levelNum) || levelNum <= 100) {
      return res.status(403).json({ status: 'error', message: 'You cannot drop courses at level 100' });
    }

    await Student.findByIdAndUpdate(student._id, {
      $pull: { enrolledCourses: { courseId: enrollment.courseId } }
    });

    res.json({ status: 'success', message: 'Course dropped successfully' });
  } catch (error) {
    console.error('Drop course error:', error);
    res.status(500).json({ status: 'error', message: 'Error dropping course' });
  }
});

// Get student dashboard overview - Optimized with better error handling
router.get('/dashboard', async (req, res) => {
  try {
    const student = req.student;
    
    // Use Promise.all for parallel execution of independent queries
    const [applications, payments] = await Promise.all([
      Application.find({ email: student.email })
        .populate('programChoices')
        .sort({ applicationDate: -1 })
        .limit(10), // Limit to improve performance
      
      Payment.find({
        $or: [
          { 'metadata.studentEmail': student.email },
          { 'customer.email': student.email }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(10) // Limit to improve performance
    ]);
    
    // Calculate dashboard stats
    const stats = {
      totalApplications: applications.length,
      pendingApplications: applications.filter(app => app.status === 'pending').length,
      acceptedApplications: applications.filter(app => app.status === 'accepted').length,
      rejectedApplications: applications.filter(app => app.status === 'rejected').length,
      totalPayments: payments.reduce((sum, payment) => {
        return payment.status === 'success' ? sum + (payment.amount / 100) : sum; // Convert from kobo
      }, 0),
      pendingPayments: payments.filter(payment => payment.status === 'pending').length,
    };
    
    // Get recent activities (last 3 applications and payments)
    const recentApplications = applications.slice(0, 3);
    const recentPayments = payments.slice(0, 3);
    
    // Get student's program information and enrolled courses with better error handling
    let programInfo = null;
    let enrolledCourses = [];
    let assignedProgram = null;
    
    try {
      if (student.enrolledCourses && student.enrolledCourses.length > 0) {
        // Get the program from the first enrolled course
        const firstEnrollment = student.enrolledCourses[0];
        if (firstEnrollment.programId) {
          const Program = require('../models/Program');
          programInfo = await Program.findById(firstEnrollment.programId).select('name code department');
        }
        
        // Get enrolled courses with subject details (limit to improve performance)
        const enrolledCourseIds = student.enrolledCourses
          .slice(0, 10) // Limit to 10 courses
          .map(ec => ec.courseId);
        
        enrolledCourses = await Subject.find({ 
          _id: { $in: enrolledCourseIds },
          isActive: true
        })
        .populate('program', 'name code')
        .limit(10);
      } else {
        // If no enrolled courses, check if student has an accepted application with assigned program
        const acceptedApplication = applications.find(app => app.status === 'accepted' && app.assignedProgram);
        if (acceptedApplication) {
          assignedProgram = acceptedApplication.assignedProgram;
        }
      }
    } catch (programError) {
      console.warn('Warning: Error fetching program information:', programError.message);
      // Continue with other data even if program info fails
    }
    
    res.json({
      status: 'success',
      data: {
        student: {
          id: student._id,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone,
          accountType: student.accountType,
          isEmailVerified: student.isEmailVerified,
          registrationDate: student.registrationDate,
          program: programInfo,
          assignedProgram: assignedProgram,
          enrolledCourses: enrolledCourses
        },
        stats,
        recentApplications,
        recentPayments
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching dashboard data. Please try again later.'
    });
  }
});

// Get student profile
router.get('/profile', async (req, res) => {
  try {
    const student = req.student;
    // Determine current program and level
    let programInfo = null;
    let currentLevel = null;
    let department = null;
    if (student.enrolledCourses && student.enrolledCourses.length > 0) {
      const Program = require('../models/Program');
      const firstEnrollment = student.enrolledCourses[0];
      currentLevel = firstEnrollment.level || null;
      if (firstEnrollment.programId) {
        programInfo = await Program.findById(firstEnrollment.programId);
        department = programInfo ? programInfo.department : null;
      }
    }
    
    // Remove sensitive fields
    const studentData = {
      id: student._id,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      dateOfBirth: student.dateOfBirth,
      accountType: student.accountType,
      isEmailVerified: student.isEmailVerified,
      address: student.address,
      emergencyContact: student.emergencyContact,
      notifications: student.notifications,
      profilePicture: student.profilePicture,
      registrationDate: student.registrationDate,
      lastLoginAt: student.lastLoginAt,
      program: programInfo,
      currentLevel,
      department
    };
    
    res.json({
      status: 'success',
      data: {
        student: studentData
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching profile data'
    });
  }
});

// Update student profile
router.patch('/profile', async (req, res) => {
  try {
    const student = req.student;
    const {
      firstName,
      lastName,
      phone,
      dateOfBirth,
      address,
      emergencyContact,
      notifications
    } = req.body;
    
    // Update allowed fields
    const updateData = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (phone) updateData.phone = phone;
    if (dateOfBirth) updateData.dateOfBirth = new Date(dateOfBirth);
    if (address) updateData.address = address;
    if (emergencyContact) updateData.emergencyContact = emergencyContact;
    if (notifications) updateData.notifications = notifications;
    
    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        student: {
          id: updatedStudent._id,
          firstName: updatedStudent.firstName,
          lastName: updatedStudent.lastName,
          email: updatedStudent.email,
          phone: updatedStudent.phone,
          dateOfBirth: updatedStudent.dateOfBirth,
          accountType: updatedStudent.accountType,
          isEmailVerified: updatedStudent.isEmailVerified,
          address: updatedStudent.address,
          emergencyContact: updatedStudent.emergencyContact,
          notifications: updatedStudent.notifications
        }
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating profile'
    });
  }
});

// Get student applications
router.get('/applications', async (req, res) => {
  try {
    const student = req.student;
    
    const applications = await Application.find({ email: student.email })
      .sort({ applicationDate: -1 });
    
    res.json({
      status: 'success',
      data: {
        applications
      }
    });
  } catch (error) {
    console.error('Applications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching applications'
    });
  }
});

// Get specific application
router.get('/applications/:id', async (req, res) => {
  try {
    const student = req.student;
    
    const application = await Application.findOne({
      _id: req.params.id,
      email: student.email
    });
    
    if (!application) {
      return res.status(404).json({
        status: 'error',
        message: 'Application not found'
      });
    }
    
    // Get associated payments
    const payments = await Payment.find({ application: application._id })
      .sort({ createdAt: -1 });
    
    res.json({
      status: 'success',
      data: {
        application,
        payments
      }
    });
  } catch (error) {
    console.error('Application detail error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching application details'
    });
  }
});

// Get payment history
router.get('/payments-old', async (req, res) => {
  try {
    const student = req.student;
    
    // Get student applications first (by email or phone to be resilient)
    const applications = await Application.find({
      $or: [
        { email: student.email },
        { phone: student.phone }
      ]
    });
    const applicationIds = applications.map(app => app._id);
    
    // Get payments for these applications
    const payments = await Payment.find({
      application: { $in: applicationIds }
    })
    .populate('application', 'surname otherNames programChoices applicationDate status')
    .sort({ createdAt: -1 });
    
    res.json({
      status: 'success',
      data: {
        payments
      }
    });
  } catch (error) {
    console.error('Payments error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching payment history'
    });
  }
});

// Get available courses
router.get('/courses-old', async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true })
      .sort({ title: 1 });
    
    res.json({
      status: 'success',
      data: {
        courses
      }
    });
  } catch (error) {
    console.error('Courses error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching courses'
    });
  }
});

// Submit new application (for enrolled students)
router.post('/applications', requireEmailVerification, async (req, res) => {
  try {
    const student = req.student;
    
    // Check if student can submit applications
    if (student.accountType === 'suspended') {
      return res.status(403).json({
        status: 'error',
        message: 'Your account is suspended. You cannot submit new applications.'
      });
    }
    
    // Create application with student's email
    const applicationData = {
      ...req.body,
      email: student.email,
      surname: student.lastName,
      otherNames: student.firstName,
      phone: student.phone
    };
    
    const application = await Application.create(applicationData);
    
    // Add application to student's applications array
    await Student.findByIdAndUpdate(
      student._id,
      { $push: { applications: application._id } }
    );
    
    // Create application fee for this application (use Settings)
    const Settings = require('../models/Settings');
    const settingsDoc = await Settings.getOrCreate();
    const applicationFee = new Fee({
      name: `Application Fee - ${application.programChoices[0] || 'Program Application'}`,
      type: 'application',
      amount: settingsDoc.applicationFee || 5000,
      description: `Application fee for ${application.programChoices[0] || 'program application'}`,
      isActive: true
    });
    
    await applicationFee.save();
    
    res.status(201).json({
      status: 'success',
      message: 'Application submitted successfully',
      data: {
        application
      }
    });
  } catch (error) {
    console.error('Application submission error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error submitting application'
    });
  }
});

// Request email verification resend
router.post('/resend-verification', async (req, res) => {
  try {
    const student = req.student;
    
    if (student.isEmailVerified) {
      return res.status(400).json({
        status: 'error',
        message: 'Email is already verified'
      });
    }
    
    // Generate new verification token
    const verifyToken = student.createEmailVerificationToken();
    await student.save({ validateBeforeSave: false });
    
    // Send email verification (in demo mode, just log)
    console.log(`Email verification token for ${student.email}: ${verifyToken}`);
    console.log(`Verification URL: ${process.env.CLIENT_URL}/student/verify-email?token=${verifyToken}`);
    
    res.json({
      status: 'success',
      message: 'Verification email sent successfully'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error sending verification email'
    });
  }
});

// Get student documents
router.get('/documents', async (req, res) => {
  try {
    const student = req.student;
    
    res.json({
      status: 'success',
      data: {
        documents: student.documents || []
      }
    });
  } catch (error) {
    console.error('Documents error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching documents'
    });
  }
});

// Upload document
router.post('/documents/upload', (req, res) => {
  // Wrap multer to capture errors like LIMIT_FILE_SIZE
  upload.single('document')(req, res, async (err) => {
    if (err) {
      // Multer error handling
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          status: 'error',
          message: 'File too large. Maximum size is 5MB.'
        });
      }
      return res.status(400).json({
        status: 'error',
        message: 'Upload error: ' + err.message,
      });
    }

    try {
      const student = req.student;
      const { type } = req.body;

      if (req.fileValidationError) {
        return res.status(400).json({ status: 'error', message: req.fileValidationError });
      }

      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded'
        });
      }

      if (!type) {
        return res.status(400).json({
          status: 'error',
          message: 'Document type is required'
        });
      }

      const document = {
        _id: new mongoose.Types.ObjectId(),
        type,
        originalName: req.file.originalname,
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size,
        mimetype: req.file.mimetype,
        uploadedAt: new Date(),
        url: `/uploads/student-documents/${req.file.filename}`
      };

      // Add document to student's documents array
      const updatedStudent = await Student.findByIdAndUpdate(
        student._id,
        { $push: { documents: document } },
        { new: true }
      );

      if (!updatedStudent) {
        throw new Error('Failed to update student document record');
      }

      res.status(201).json({
        status: 'success',
        message: 'Document uploaded successfully',
        data: { document }
      });
    } catch (error) {
      console.error('Document upload error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error uploading document: ' + error.message,
      });
    }
  });
});

// Delete a document
router.delete('/documents/:documentId', async (req, res) => {
  try {
    const student = req.student;
    const { documentId } = req.params;

    // Find the document on the student record
    const document = (student.documents || []).find(
      (doc) => doc._id.toString() === documentId
    );
    if (!document) {
      return res.status(404).json({
        status: 'error',
        message: 'Document not found',
      });
    }

    // Delete file from filesystem if exists
    if (document.path && fs.existsSync(document.path)) {
      try {
        fs.unlinkSync(document.path);
      } catch (fsErr) {
        console.warn('Unable to delete file from filesystem:', fsErr);
      }
    }

    // Remove document from student's documents array
    await Student.findByIdAndUpdate(student._id, {
      $pull: { documents: { _id: documentId } },
    });

    res.json({
      status: 'success',
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('Document deletion error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting document',
    });
  }
});

router.get('/payments', async (req, res) => {
  try {
    const student = req.student;
    
    // Import Fee model
    const Fee = require('../models/Fee');
    
    // Get student applications first (match by email or phone)
    const applications = await Application.find({
      $or: [
        { email: (student.email || '').toLowerCase() },
        ...(student.phone ? [{ phone: student.phone }] : [])
      ]
    });
    const applicationIds = applications.map(app => app._id);
    
    // Get payments for these applications
    const applicationPayments = await Payment.find({
      application: { $in: applicationIds }
    })
    .populate('application', 'surname otherNames programChoices applicationDate status')
    .sort({ createdAt: -1 });
    
    // Get payments for fees
    const feePayments = await Payment.find({
      'metadata.studentId': student._id.toString()
    })
    .sort({ createdAt: -1 });
    
    // Combine all payments
    const allPayments = [...applicationPayments, ...feePayments];
    
    // Get pending fees based on student's enrollment status
    let pendingFees = [];
    
    if (student.accountType === 'prospective') {
      // For prospective students, show application fees for their applications
      const Settings = require('../models/Settings');
      const settings = await Settings.getOrCreate();
      // Prefer active Fee record for application fee; if none active, do not include pending
      const activeAppFee = await Fee.findOne({ type: 'application', isActive: true, program: null });
      const unpaidApplications = applications.filter(app => 
        !applicationPayments.some(p => 
          p.application && p.application._id.toString() === app._id.toString() && 
          p.status === 'success'
        )
      );
      
      // For application fees, we should use the application ID and mark it properly
      pendingFees = unpaidApplications.map(app => ({
        _id: app._id,
        amount: activeAppFee ? (activeAppFee.amount || settings.applicationFee || 0) : (settings.applicationFee || 0),
        description: `Application Fee - ${app.programChoices[0] || 'Program Application'}`,
        type: 'application_fee', // Changed from 'application' to 'application_fee' to differentiate
        status: 'pending',
        createdAt: app.applicationDate,
        metadata: {
          applicationId: app._id,
          feeType: 'application'
        }
      }));
    } else if (student.accountType === 'enrolled') {
      // For enrolled students, check if they need to pay registration fees
      // Get registration fees for their program and current level
      const currentLevel = student.enrolledCourses.length > 0 
        ? student.enrolledCourses[0].level || '100' 
        : '100';
        
      const programId = student.enrolledCourses.length > 0 
        ? student.enrolledCourses[0].programId 
        : null;
      
      // Get registration fees that haven't been paid yet
      const registrationFees = await Fee.find({
        type: 'registration',
        isActive: true,
        $or: [
          { program: null }, // Global fees
          { program: programId }, // Program-specific fees
        ],
        $or: [
          { level: 'all' },
          { level: currentLevel }
        ]
      });
      
      // Filter out fees that have already been paid
      const paidFeeIds = feePayments
        .filter(p => p.metadata && p.metadata.feeType === 'registration' && p.status === 'success')
        .map(p => p.metadata.feeId);
      
      const unpaidRegistrationFees = registrationFees.filter(fee => 
        !paidFeeIds.includes(fee._id.toString())
      );
      
      pendingFees = unpaidRegistrationFees.map(fee => ({
        _id: fee._id,
        amount: fee.amount,
        description: fee.name,
        type: 'registration_fee', // Changed from fee.type to be more specific
        program: fee.program,
        level: fee.level,
        status: 'pending',
        createdAt: new Date(),
        metadata: {
          feeId: fee._id,
          studentId: student._id,
          feeType: 'registration'
        }
      }));
    }
    
    res.json({
      status: 'success',
      data: {
        payments: allPayments,
        pendingPayments: pendingFees
      }
    });
  } catch (error) {
    console.error('Payments error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching payment history: ' + error.message
    });
  }
});

// Get courses data with enrollment status
router.get('/courses', async (req, res) => {
  try {
    const student = req.student;
    
    // Get student's program
    let studentProgram = student.enrolledCourses.length > 0 
      ? student.enrolledCourses[0].programId 
      : null;
    
    let availableSubjects = [];
    let enrolledSubjects = [];
    let usingAssignedProgram = false;
    
    if (studentProgram) {
      // Get all subjects for the student's program
      availableSubjects = await Subject.find({ 
        program: studentProgram, 
        isActive: true 
      })
      .sort({ level: 1, semester: 1, code: 1 });
      
      // Get student's enrolled subjects
      const enrolledSubjectIds = student.enrolledCourses.map(ec => ec.courseId);
      enrolledSubjects = await Subject.find({ 
        _id: { $in: enrolledSubjectIds },
        isActive: true
      })
      .populate('program', 'name code')
      .sort({ level: 1, semester: 1, code: 1 });
    }
    else {
      // If no enrolled courses, check accepted application with assigned program
      const acceptedApplication = await Application.findOne({
        email: student.email,
        status: 'accepted',
        assignedProgram: { $ne: null }
      });
      if (acceptedApplication && acceptedApplication.assignedProgram) {
        usingAssignedProgram = true;
        const Program = require('../models/Program');
        const programDoc = await Program.findOne({ name: acceptedApplication.assignedProgram });
        if (programDoc) {
          studentProgram = programDoc._id;
          // Show default first session (Level 100, First semester) subjects for registration
          availableSubjects = await Subject.find({
            program: studentProgram,
            isActive: true,
            level: '100',
            semester: 'First'
          }).sort({ code: 1 });
        }
      }
    }
    
    res.json({
      status: 'success',
      data: {
        enrolledSubjects,
        availableSubjects,
        context: usingAssignedProgram ? 'assignedProgram' : 'enrolledProgram'
      }
    });
  } catch (error) {
    console.error('Courses error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching courses'
    });
  }
});

// Enroll in a subject
router.post('/courses/:subjectId/enroll', async (req, res) => {
  try {
    const student = req.student;
    const { subjectId } = req.params;
    const { level, semester } = req.body;
    
    // Check if student has paid fees (simplified check)
    const hasPaidFees = student.accountType === 'enrolled';
    
    if (!hasPaidFees) {
      return res.status(403).json({
        status: 'error',
        message: 'Please pay all school fees before enrolling in courses'
      });
    }
    
    // Check if subject exists
    const subject = await Subject.findById(subjectId);
    if (!subject || !subject.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Subject not found or not available'
      });
    }
    
    // Check if already enrolled
    const alreadyEnrolled = student.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === subjectId
    );
    
    if (alreadyEnrolled) {
      return res.status(400).json({
        status: 'error',
        message: 'You are already enrolled in this subject'
      });
    }
    
    // Check prerequisites
    const missingPrerequisites = [];
    for (const prereqId of subject.prerequisites) {
      const hasPrereq = student.enrolledCourses.some(
        ec => ec.courseId.toString() === prereqId.toString() && 
              (ec.status === 'completed' || ec.status === 'passed')
      );
      if (!hasPrereq) {
        missingPrerequisites.push(prereqId);
      }
    }
    
    if (missingPrerequisites.length > 0) {
      const prereqSubjects = await Subject.find({
        _id: { $in: missingPrerequisites }
      });
      return res.status(400).json({
        status: 'error',
        message: 'You must complete the following prerequisites first',
        prerequisites: prereqSubjects.map(s => s.name)
      });
    }
    
    // Enroll in subject
    const enrollment = {
      courseId: subject._id,
      programId: subject.program,
      enrolledAt: new Date(),
      level: level || '100',
      semester: semester || 'First',
      status: 'not-started',
      progress: {
        completedLessons: 0,
        totalLessons: 0
      }
    };
    
    await Student.findByIdAndUpdate(
      student._id,
      { $push: { enrolledCourses: enrollment } },
      { new: true }
    );
    
    res.status(200).json({
      status: 'success',
      message: `Successfully enrolled in ${subject.name}`,
      data: {
        enrollment
      }
    });
  } catch (error) {
    console.error('Subject enrollment error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error enrolling in subject'
    });
  }
});

// Get enrolled courses with details
router.get('/courses/enrolled', async (req, res) => {
  try {
    const student = req.student;
    
    // Get student's enrolled subjects with details
    const studentWithSubjects = await Student.findById(student._id)
      .populate('enrolledCourses.courseId')
      .populate('enrolledCourses.programId');
    
    const enrolledSubjects = studentWithSubjects.enrolledCourses.map(enrollment => ({
      ...enrollment.toObject(),
      subject: enrollment.courseId,
      program: enrollment.programId
    }));
    
    res.json({
      status: 'success',
      data: {
        enrolledSubjects
      }
    });
  } catch (error) {
    console.error('Get enrolled subjects error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching enrolled subjects'
    });
  }
});

module.exports = router;