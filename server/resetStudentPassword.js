const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './.env' });

// Import the Student model
const Student = require('./models/Student');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Find the student
  const student = await Student.findOne({ email: 'nazifiibrahimgaya@gmail.com' });
  
  if (student) {
    console.log('Found student:', student.firstName, student.lastName);
    
    // Set a new password
    const newPassword = 'test123';
    const salt = await bcrypt.genSalt(12);
    student.password = await bcrypt.hash(newPassword, salt);
    
    // Save the updated student
    await student.save();
    
    console.log('Password updated successfully!');
    console.log('New password:', newPassword);
  } else {
    console.log('Student not found');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});