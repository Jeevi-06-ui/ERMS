const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['super_admin', 'hr', 'mentor', 'employee', 'intern'],
    default: 'intern'
  },
  department: {
    type: String,
    enum: ['engineering', 'design', 'marketing', 'hr', 'sales', 'none'],
    default: 'none'
  },
  points: {
    type: Number,
    default: 0
  },
  badges: [{
    type: String
  }],
  reviews: [{
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  phone: {
    type: String
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  // Specific to Interns
  college: String,
  branch: String,
  year: String,
  skills: [String],
  resumeUrl: String,
  linkedin: String,
  github: String,
  mentorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Specific to Employees
  salary: Number,
  joiningDate: Date,
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
