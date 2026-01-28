const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Student and Subject models
const Student = require('./models/Student');
const Subject = require('./models/Subject');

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
  
  // Find subjects for the student's program (assuming Computer Science for now)
  // In a real scenario, we would get the program from the student's application or assigned program
  const Program = require('./models/Program');
  const program = await Program.findOne({ name: 'Computer Science' });
  
  if (!program) {
    console.log('Computer Science program not found');
    mongoose.connection.close();
    return;
  }
  
  console.log(`Found program: ${program.name}`);
  
  // Find all subjects for this program
  const subjects = await Subject.find({ 
    program: program._id,
    isActive: true
  });
  
  console.log(`Found ${subjects.length} subjects for ${program.name}:`);
  subjects.forEach(subject => {
    console.log(`  - ${subject.name} (${subject.code})`);
  });
  
  // Enroll the student in all subjects
  if (subjects.length > 0) {
    const enrollments = subjects.map(subject => ({
      courseId: subject._id,
      programId: program._id,
      enrolledAt: new Date(),
      level: subject.level,
      semester: subject.semester,
      status: 'not-started',
      progress: {
        completedLessons: 0,
        totalLessons: 0
      }
    }));
    
    // Update the student with the new enrollments
    student.enrolledCourses = enrollments;
    await student.save();
    
    console.log(`Successfully enrolled ${student.firstName} in ${subjects.length} subjects`);
  } else {
    console.log('No subjects found to enroll in');
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});