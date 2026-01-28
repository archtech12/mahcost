const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  duration: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  department: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Program', programSchema);