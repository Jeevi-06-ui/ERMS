const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  internId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  workDone: {
    type: String,
    required: true
  },
  hoursWorked: {
    type: Number,
    required: true
  },
  challenges: {
    type: String
  },
  tomorrowPlan: {
    type: String
  },
  mentorReview: {
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    feedback: String,
    qualityScore: {
      type: Number,
      min: 1,
      max: 10
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
