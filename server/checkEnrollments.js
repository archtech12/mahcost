const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Student and Subject models
const Student = require('./models/Student');
const Subject = require('./models/Subject');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Get all students
  const students = await Student.find({});
  console.log('Total students:', students.length);
  
  // Check enrollment status for each student
  for (const student of students) {
    console.log(`\nStudent: ${student.firstName} ${student.lastName} (${student.email})`);
    console.log(`Account Type: ${student.accountType}`);
    console.log(`Enrolled Courses: ${student.enrolledCourses.length}`);
    
    if (student.enrolledCourses.length > 0) {
      console.log('Enrolled Subjects:');
      for (const enrollment of student.enrolledCourses) {
        const subject = await Subject.findById(enrollment.courseId);
        console.log(`  - ${subject ? subject.name : 'Unknown Subject'} (Level: ${enrollment.level}, Status: ${enrollment.status})`);
      }
    } else {
      console.log('  No enrolled subjects');
    }
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});