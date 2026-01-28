const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Financial Settings
  applicationFee: { type: Number, default: 10000 },
  registrationFee: { type: Number, default: 50000 },

  // Academic Settings
  sessionStartDate: { type: Date },
  maxApplicationsPerStudent: { type: Number, default: 3 },

  // College Information
  collegeName: { type: String, default: "MACOHST College" },
  collegeAddress: { type: String, default: "No. 2 along Jahun Road, Dundun, Ajingi L.G.A, Kano State" },
  collegePhone: { type: String, default: "08068403357" },
  collegeEmail: { type: String, default: "admissions@macohst.edu.ng" },
  timezone: { type: String, default: "Africa/Lagos" },

  // Notifications
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true },
    applicationSubmitted: { type: Boolean, default: true },
    applicationStatusUpdated: { type: Boolean, default: true },
    paymentReceived: { type: Boolean, default: true },
    newInquiry: { type: Boolean, default: false }
  },

  // Email Configuration
  emailConfig: {
    smtpHost: { type: String, default: "smtp.gmail.com" },
    smtpPort: { type: Number, default: 587 },
    emailFromAddress: { type: String, default: "admissions@macohst.edu.ng" },
    emailFromName: { type: String, default: "MACOHST College" },
    smtpUsername: { type: String, default: "admissions@macohst.edu.ng" },
    smtpPassword: { type: String, default: "" }
  },

  // Paystack Configuration
  paystackConfig: {
    secretKey: { type: String },
    publicKey: { type: String, default: "pk_test_711c8d31bd571db41e6fe74eb23aa6b9dec8e749" }
  },

  // Security Configuration
  securityConfig: {
    jwtSecret: { type: String, default: "macohst_jwt_secret_key_2025_very_secure_minimum_32_chars" },
    jwtAdminSecret: { type: String, default: "macohst_admin_jwt_secret_2025_very_secure_minimum_32_chars" },
    jwtExpiresIn: { type: String, default: "7d" }
  },

  // Appearance Settings
  appearance: {
    primaryColor: { type: String, default: "blue" },
    theme: { type: String, default: "light" },
    dateFormat: { type: String, default: "DD/MM/YYYY" },
    timeFormat: { type: String, default: "24h" }
  },

  // Metadata
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now },
}, { minimize: true });

// Singleton-like behavior: only one document used for global settings
settingsSchema.statics.getOrCreate = async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

module.exports = mongoose.model('Settings', settingsSchema);