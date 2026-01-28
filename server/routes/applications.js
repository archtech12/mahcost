const express = require('express');
const Application = require('../models/Application');
const Student = require('../models/Student'); // Add this import
const Program = require('../models/Program'); // Add this import
const { notifyNewApplication, notifyStatusUpdate } = require('../middleware/emailNotifications');
const router = express.Router();

// Get all applications (for admin)
router.get('/', async (req, res) => {
  try {
    const applications = await Application.find().sort({ applicationDate: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single application
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new application with email notification
router.post('/', notifyNewApplication, async (req, res) => {
  try {
    const application = new Application(req.body);
    const savedApplication = await application.save();
    
    // Store application in response locals for middleware
    res.locals.application = savedApplication;
    
    res.status(201).json(savedApplication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update application status with email notification
router.patch('/:id', notifyStatusUpdate, async (req, res) => {
  try {
    // Prepare update data
    const updateData = {};
    
    // Handle status update
    if (req.body.status) {
      updateData.status = req.body.status;
    }
    
    // Handle program assignment
    if (req.body.assignedProgram) {
      updateData.assignedProgram = req.body.assignedProgram;
    }
    
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    
    // If application is accepted and program is assigned, automatically create student account
    if (application.status === 'accepted' && application.assignedProgram && !application.studentCreated) {
      try {
        // Check if student already exists
        const existingStudent = await Student.findOne({ 
          $or: [
            { email: application.email },
            { phone: application.phone }
          ]
        });
        
        if (!existingStudent) {
          // Get program details
          const program = await Program.findById(application.assignedProgram);
          
          // Create student account
          const newStudent = await Student.create({
            firstName: application.otherNames.split(' ')[0] || application.otherNames,
            lastName: application.surname,
            email: application.email,
            phone: application.phone,
            password: 'temp1234', // Temporary password, should be changed by student
            accountType: 'enrolled',
            applications: [application._id],
            enrolledProgram: application.assignedProgram,
            enrolledCourses: program ? program.subjects.map(subject => ({
              subjectId: subject,
              level: '100', // Default to 100 level for new students
              programId: application.assignedProgram,
              semester: 'first'
            })) : []
          });
          
          // Mark application as having created student
          application.studentCreated = true;
          await application.save();
        } else {
          // If student exists, update their account type and program info
          existingStudent.accountType = 'enrolled';
          existingStudent.enrolledProgram = application.assignedProgram;
          
          // Add application to student's applications if not already there
          if (!existingStudent.applications.includes(application._id)) {
            existingStudent.applications.push(application._id);
          }
          
          // If no enrolled courses, add default courses
          if (!existingStudent.enrolledCourses || existingStudent.enrolledCourses.length === 0) {
            const program = await Program.findById(application.assignedProgram);
            if (program) {
              existingStudent.enrolledCourses = program.subjects.map(subject => ({
                subjectId: subject,
                level: '100',
                programId: application.assignedProgram,
                semester: 'first'
              }));
            }
          }
          
          await existingStudent.save();
          
          // Mark application as having created student
          application.studentCreated = true;
          await application.save();
        }
      } catch (studentError) {
        console.error('Error creating student account:', studentError);
        // Don't fail the application update if student creation fails
      }
    }
    
    // Store application in response locals for middleware
    res.locals.application = application;
    
    res.json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete application
router.delete('/:id', async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Public route to check application status - Modified to allow search with any field
router.post('/status', async (req, res) => {
  try {
    const { applicationId, email, phone } = req.body;
    
    // Check if at least one field is provided
    if (!applicationId && !email && !phone) {
      return res.status(400).json({ 
        message: 'Please provide at least one of: Application ID, Email, or Phone Number' 
      });
    }
    
    // Build search query based on provided fields
    const searchQuery = {};
    
    if (applicationId) {
      searchQuery._id = applicationId;
    }
    
    if (email) {
      searchQuery.email = email.toLowerCase();
    }
    
    if (phone) {
      searchQuery.phone = phone;
    }
    
    const application = await Application.findOne(searchQuery)
      .select('-examinationResults -additionalResults -documents');
    
    if (!application) {
      return res.status(404).json({ 
        message: 'Application not found with the provided details' 
      });
    }
    
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving application status' });
  }
});

module.exports = router;