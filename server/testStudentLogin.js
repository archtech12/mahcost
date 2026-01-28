const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './.env' });

// Import the Student model
const Student = require('./models/Student');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Try to find a student
  const student = await Student.findOne({});
  
  if (student) {
    console.log('Found student:', student.firstName, student.lastName);
    console.log('Student email:', student.email);
    
    // Test password (you'll need to replace this with an actual password)
    const testPassword = 'test123'; // This is just for testing
    
    // Check if we can authenticate
    const isMatch = await bcrypt.compare(testPassword, student.password);
    console.log('Password match:', isMatch);
    
    // Generate a JWT token (similar to how the auth route does it)
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { id: student._id, role: 'student' },
      process.env.JWT_SECRET || 'macohst_jwt_secret_key_2025_very_secure_minimum_32_chars',
      { expiresIn: '7d' }
    );
    
    console.log('Generated token:', token);
  } else {
    console.log('No students found');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});