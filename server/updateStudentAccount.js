const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Student model
const Student = require('./models/Student');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Find the enrolled student
  const student = await Student.findOne({ accountType: 'enrolled' });
  
  if (!student) {
    console.log('No enrolled student found');
    mongoose.connection.close();
    return;
  }
  
  console.log(`Found enrolled student: ${student.firstName} ${student.lastName}`);
  console.log(`Current account type: ${student.accountType}`);
  console.log(`Email verified: ${student.isEmailVerified}`);
  
  // Make sure the student's email is verified (required for course access)
  if (!student.isEmailVerified) {
    student.isEmailVerified = true;
    console.log('Email verification set to true');
  }
  
  // Save the updated student
  await student.save();
  
  console.log(`Student ${student.firstName} ${student.lastName} is ready to access courses`);
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});