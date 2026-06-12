const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Attendance = require('./models/Attendance');
  const User = require('./models/User');

  const date = "2026-06-11";
  const role = "intern";
  let filter = {};

  if (date) {
    const queryDate = new Date(date);
    queryDate.setHours(0,0,0,0);
    const nextDate = new Date(queryDate);
    nextDate.setDate(queryDate.getDate() + 1);
    filter.date = { $gte: queryDate, $lt: nextDate };
    console.log("Date filter:", filter.date);
  }

  if (role) {
    const usersWithRole = await User.find({ role }).select('_id');
    const userIds = usersWithRole.map(u => u._id);
    console.log("User IDs with role intern:", userIds);
    filter.userId = { $in: userIds };
  }

  console.log("Final Filter:", JSON.stringify(filter, null, 2));

  const logs = await Attendance.find(filter).populate('userId', 'name email role department').sort({ date: -1 });
  console.log('Returned Logs:', logs.length);
  process.exit(0);
}

check();
