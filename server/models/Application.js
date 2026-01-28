const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  subject: String,
  grade: String,
  year: String,
  centerNo: String,
  examNo: String
});

const applicationSchema = new mongoose.Schema({
  surname: {
    type: String,
    required: true
  },
  otherNames: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  maritalStatus: {
    type: String,
    required: true
  },
  stateOfOrigin: {
    type: String,
    required: true
  },
  lgaOfOrigin: {
    type: String,
    required: true
  },
  permanentAddress: {
    type: String,
    required: true
  },
  nextOfKin: {
    type: String,
    required: true
  },
  nextOfKinPhone: {
    type: String,
    required: true
  },
  nextOfKinAddress: {
    type: String,
    required: true
  },
  examinationResults: [resultSchema],
  additionalResults: [resultSchema],
  programChoices: [{
    type: String,
    required: true
  }],
  // The program that was assigned to the student after acceptance
  assignedProgram: {
    type: String,
    default: null
  },
  employed: {
    type: Boolean,
    default: false
  },
  employer: String,
  employerAddress: String,
  documents: {
    birthCertificate: {
      type: Boolean,
      default: false
    },
    primarySchoolCertificate: {
      type: Boolean,
      default: false
    },
    statementOfResults: {
      type: Boolean,
      default: false
    },
    testimonial: {
      type: Boolean,
      default: false
    }
  },
  status: {
    type: String,
    enum: ['pending', 'under-review', 'accepted', 'rejected'],
    default: 'pending'
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'free'],
    default: 'pending'
  },
  // Track if the student has been converted to an enrolled student
  studentCreated: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Application', applicationSchema);