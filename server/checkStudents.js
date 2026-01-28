const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Student model
const Student = require('./models/Student');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Check if there are any students
  const students = await Student.find({});
  console.log('Existing students:', students.length);
  
  if (students.length > 0) {
    console.log('Sample student:', students[0]);
  } else {
    console.log('No students found in the database');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});