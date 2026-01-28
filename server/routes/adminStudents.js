const express = require('express');
const crypto = require('crypto'); // Add this line
const { protect, restrictTo } = require('../middleware/auth');
const Student = require('../models/Student');
const Application = require('../models/Application');
const Program = require('../models/Program');
const Payment = require('../models/Payment'); // Add this import
const Fee = require('../models/Fee'); // Add this import

const router = express.Router();

// All routes protected and only for admins
router.use(protect);
router.use(restrictTo('admin'));

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().sort({ lastName: 1 });
    res.json({
      status: 'success',
      data: {
        students
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching students'
    });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }
    res.json({
      status: 'success',
      data: {
        student
      }
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching student'
    });
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }
    res.json({
      status: 'success',
      message: 'Student updated successfully',
      data: {
        student
      }
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating student'
    });
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }
    res.json({
      status: 'success',
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting student'
    });
  }
});

// Create student account from application
router.post('/create-student-from-application/:applicationId', async (req, res) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    
    if (!application) {
      return res.status(404).json({
        status: 'error',
        message: 'Application not found'
      });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ email: application.email });
    if (existingStudent) {
      // If student exists but was created from this application, return success
      if (existingStudent.applications.includes(application._id)) {
        return res.status(200).json({
          status: 'success',
          message: 'Student account already exists',
          data: {
            student: {
              id: existingStudent._id,
              firstName: existingStudent.firstName,
              lastName: existingStudent.lastName,
              email: existingStudent.email,
              accountType: existingStudent.accountType,
              assignedProgram: application.assignedProgram
            }
          }
        });
      } else {
        // Student exists but not from this application
        return res.status(400).json({
          status: 'error',
          message: 'Student account already exists for this email'
        });
      }
    }

    // Generate temporary password
    const tempPassword = crypto.randomBytes(8).toString('hex');
    
    // Create student account
    const newStudent = await Student.create({
      firstName: application.otherNames.split(' ')[0] || application.otherNames,
      lastName: application.surname,
      email: application.email,
      phone: application.phone,
      password: tempPassword,
      accountType: 'enrolled',
      applications: [application._id]
    });

    // If the application has an assigned program, automatically enroll the student in level 100 courses
    if (application.assignedProgram) {
      try {
        // Find the program by name
        const program = await Program.findOne({ name: application.assignedProgram });
        
        if (program) {
          // Find all level 100 subjects for this program
          const Subject = require('../models/Subject');
          const level100Subjects = await Subject.find({ 
            program: program._id, 
            level: '100',
            isActive: true
          });
          
          // Enroll student in all level 100 subjects for first semester
          const enrollments = level100Subjects.map(subject => ({
            courseId: subject._id,
            programId: program._id,
            enrolledAt: new Date(),
            level: '100',
            semester: 'First',
            status: 'not-started',
            progress: {
              completedLessons: 0,
              totalLessons: 0
            }
          }));
          
          // Update student with enrollments
          await Student.findByIdAndUpdate(newStudent._id, {
            $push: { enrolledCourses: { $each: enrollments } }
          });
          
          console.log(`Auto-enrolled student in ${enrollments.length} courses for program: ${application.assignedProgram}`);
        }
      } catch (enrollmentError) {
        console.error('Auto-enrollment error:', enrollmentError);
        // Don't fail the student creation if enrollment fails
      }
    }

    // Log the temporary credentials (in production, send via email)
    console.log(`\n=== STUDENT ACCOUNT CREATED ===`);
    console.log(`Name: ${newStudent.firstName} ${newStudent.lastName}`);
    console.log(`Email: ${newStudent.email}`);
    console.log(`Temporary Password: ${tempPassword}`);
    console.log(`Login URL: ${process.env.CLIENT_URL}/student/login`);
    console.log(`===============================\n`);

    res.status(201).json({
      status: 'success',
      message: 'Student account created successfully',
      data: {
        student: {
          id: newStudent._id,
          firstName: newStudent.firstName,
          lastName: newStudent.lastName,
          email: newStudent.email,
          accountType: newStudent.accountType,
          assignedProgram: application.assignedProgram,
          tempPassword: tempPassword // In production, don't return this
        }
      }
    });

    // Update the application to mark that student was created
    await Application.findByIdAndUpdate(req.params.applicationId, {
      studentCreated: true
    });

  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating student account'
    });
  }
});

// Bulk create student accounts from all accepted applications
router.post('/create-students-bulk', async (req, res) => {
  try {
    const acceptedApplications = await Application.find({ 
      status: 'accepted',
      // Only get applications without existing student accounts
      email: { $nin: await Student.distinct('email') }
    });

    const createdStudents = [];
    const errors = [];

    for (const application of acceptedApplications) {
      try {
        const tempPassword = crypto.randomBytes(8).toString('hex');
        
        const newStudent = await Student.create({
          firstName: application.otherNames.split(' ')[0] || application.otherNames,
          lastName: application.surname,
          email: application.email,
          phone: application.phone,
          password: tempPassword,
          accountType: 'enrolled',
          applications: [application._id]
        });

        // If the application has an assigned program, automatically enroll the student in level 100 courses
        if (application.assignedProgram) {
          try {
            // Find the program by name
            const program = await Program.findOne({ name: application.assignedProgram });
            
            if (program) {
              // Find all level 100 subjects for this program
              const Subject = require('../models/Subject');
              const level100Subjects = await Subject.find({ 
                program: program._id, 
                level: '100',
                isActive: true
              });
              
              // Enroll student in all level 100 subjects for first semester
              const enrollments = level100Subjects.map(subject => ({
                courseId: subject._id,
                programId: program._id,
                enrolledAt: new Date(),
                level: '100',
                semester: 'First',
                status: 'not-started',
                progress: {
                  completedLessons: 0,
                  totalLessons: 0
                }
              }));
              
              // Update student with enrollments
              await Student.findByIdAndUpdate(newStudent._id, {
                $push: { enrolledCourses: { $each: enrollments } }
              });
              
              console.log(`Auto-enrolled student in ${enrollments.length} courses for program: ${application.assignedProgram}`);
            }
          } catch (enrollmentError) {
            console.error('Auto-enrollment error:', enrollmentError);
            // Don't fail the student creation if enrollment fails
          }
        }

        createdStudents.push({
          name: `${newStudent.firstName} ${newStudent.lastName}`,
          email: newStudent.email,
          assignedProgram: application.assignedProgram,
          tempPassword: tempPassword
        });

        // Update the application to mark that student was created
        await Application.findByIdAndUpdate(application._id, {
          studentCreated: true
        });

        console.log(`Student account created: ${newStudent.email} - Password: ${tempPassword}`);

      } catch (error) {
        errors.push({
          email: application.email,
          error: error.message
        });
      }
    }

    res.json({
      status: 'success',
      message: `Created ${createdStudents.length} student accounts`,
      data: {
        createdStudents,
        errors
      }
    });

  } catch (error) {
    console.error('Bulk create students error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error creating student accounts'
    });
  }
});

// NEW: Get student payments
router.get('/:id/payments', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }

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
        type: 'application_fee',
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
        type: 'registration_fee',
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
    console.error('Student payments error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching student payments: ' + error.message
    });
  }
});

module.exports = router;