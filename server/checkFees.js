const mongoose = require('mongoose');
require('dotenv').config({ path: './.env' });

// Import the Fee model
const Fee = require('./models/Fee');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/macohst-college')
.then(async () => {
  console.log('MongoDB connected successfully');
  
  // Check if there are any fees
  const fees = await Fee.find({});
  console.log('Existing fees:', fees);
  
  // If no fees exist, create a sample fee
  if (fees.length === 0) {
    console.log('No fees found, creating sample fee...');
    
    const sampleFee = new Fee({
      name: 'Application Fee',
      type: 'application',
      amount: 5000,
      description: 'Fee for submitting an application',
      isActive: true
    });
    
    await sampleFee.save();
    console.log('Sample fee created:', sampleFee);
  }
  
  mongoose.connection.close();
})
.catch(err => {
  console.log('MongoDB connection error:', err);
});