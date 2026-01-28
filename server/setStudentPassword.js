const mongoose = require('mongoose');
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
    
    // Set a new password (this will be automatically hashed by the pre-save middleware)
    student.password = 'test123';
    
    // Save the updated student
    await student.save();
    
    console.log('Password updated successfully!');
    console.log('New password set to: test123');
  } else {
    console.log('Student not found');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});