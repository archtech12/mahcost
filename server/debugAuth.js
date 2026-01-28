const axios = require('axios');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './.env' });

// Import the Student model
const Student = require('./models/Student');

async function debugAuth() {
  console.log('Debugging authentication...\n');
  
  // First, let's check the student's password in the database
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college');
  console.log('MongoDB connected successfully');
  
  const student = await Student.findOne({ email: 'nazifiibrahimgaya@gmail.com' });
  if (student) {
    console.log('Student found:', student.firstName, student.lastName);
    console.log('Password hash:', student.password);
    console.log('Is active:', student.isActive);
    
    // Test password verification
    const isMatch = await bcrypt.compare('test123', student.password);
    console.log('Password match test:', isMatch);
  } else {
    console.log('Student not found');
  }
  
  mongoose.connection.close();
  
  // Now test the API login
  try {
    console.log('\nTesting API login...');
    const response = await axios.post('http://localhost:5001/api/student/auth/login', {
      email: 'nazifiibrahimgaya@gmail.com',
      password: 'test123'
    });
    console.log('Login successful:', response.data);
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
  }
}

debugAuth();