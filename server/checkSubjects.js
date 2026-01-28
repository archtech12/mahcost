const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Subject model
const Subject = require('./models/Subject');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Check if there are any subjects
  const subjects = await Subject.find({});
  console.log('Existing subjects:', subjects.length);
  
  if (subjects.length > 0) {
    console.log('Sample subject:', subjects[0]);
  } else {
    console.log('No subjects found in the database');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});