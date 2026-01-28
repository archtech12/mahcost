const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Program model
const Program = require('./models/Program');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Check if there are any programs
  const programs = await Program.find({});
  console.log('Existing programs:', programs.length);
  
  if (programs.length > 0) {
    console.log('Programs:');
    programs.forEach(program => {
      console.log(`  - ${program.name} (${program.code}) - Active: ${program.isActive}`);
    });
    
    // Check the program associated with the subject
    const Subject = require('./models/Subject');
    const subjects = await Subject.find({});
    console.log('\nSubjects and their programs:');
    for (const subject of subjects) {
      const program = programs.find(p => p._id.toString() === subject.program.toString());
      console.log(`  - ${subject.name} (${subject.code}) -> ${program ? program.name : 'Unknown Program'}`);
    }
  } else {
    console.log('No programs found in the database');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});