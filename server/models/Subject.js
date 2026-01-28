const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true
  },
  program: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Program',
    required: true
  },
  level: {
    type: String,
    required: true,
    enum: ['100', '200', '300', '400', '500']
  },
  semester: {
    type: String,
    required: true,
    enum: ['First', 'Second']
  },
  credits: {
    type: Number,
    required: true
  },
  description: {
    type: String
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Subject', subjectSchema);