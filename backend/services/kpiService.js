// KPI Service
// Calculates the Performance Score based on the formula:
// Performance = Attendance 25% + Tasks 35% + Quality 25% + Feedback 15%

const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Report = require('../models/Report');
const Subtask = require('../models/Subtask');

async function calculateKPI(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    // 1. Attendance (25%)
    // Let's assume we expect 20 working days a month.
    const expectedDays = 20;
    const attendanceCount = await Attendance.countDocuments({ userId, status: 'present' });
    let attendanceScore = (attendanceCount / expectedDays) * 100;
    if (attendanceScore > 100) attendanceScore = 100;

    // 2. Tasks (35%)
    // Total assigned vs completed
    const totalTasks = await Subtask.countDocuments({ assignedTo: userId });
    const completedTasks = await Subtask.countDocuments({ assignedTo: userId, status: 'done' });
    let taskScore = 100;
    if (totalTasks > 0) {
      taskScore = (completedTasks / totalTasks) * 100;
    }

    // 3. Quality (25%)
    // Average quality score from Mentor reviews on Daily Reports
    const reports = await Report.find({ internId: userId, "mentorReview.status": "approved" });
    let qualityScore = 100;
    if (reports.length > 0) {
      const sum = reports.reduce((acc, r) => acc + (r.mentorReview.qualityScore || 0), 0);
      qualityScore = (sum / (reports.length * 10)) * 100; // Since qualityScore is out of 10
    }

    // 4. Feedback (15%)
    // Average rating from peer reviews
    let feedbackScore = 100;
    if (user.reviews && user.reviews.length > 0) {
      const sum = user.reviews.reduce((acc, rev) => acc + (rev.rating || 0), 0);
      feedbackScore = (sum / (user.reviews.length * 5)) * 100; // rating is out of 5
    }

    // Calculate Final Performance Score
    const finalScore = (attendanceScore * 0.25) + (taskScore * 0.35) + (qualityScore * 0.25) + (feedbackScore * 0.15);

    // Save it to the user profile
    user.performanceScore = Math.round(finalScore);
    await user.save();

    return {
      finalScore: user.performanceScore,
      breakdown: {
        attendance: attendanceScore,
        tasks: taskScore,
        quality: qualityScore,
        feedback: feedbackScore
      }
    };
  } catch (err) {
    console.error("Error calculating KPI:", err);
    throw err;
  }
}

module.exports = { calculateKPI };
