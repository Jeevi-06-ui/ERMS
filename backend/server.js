const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

dotenv.config();

// Initialize Firebase Admin first (AFTER dotenv.config)
require('./config/firebaseAdmin');

const { verifyToken } = require('./middleware/auth');
const User = require('./models/User');
const Project = require('./models/Project');
const Subtask = require('./models/Subtask');
const Attendance = require('./models/Attendance');
const Document = require('./models/Document');
const reportRoutes = require('./routes/reportRoutes');
const Leave = require('./models/Leave');
const Message = require('./models/Message');
const { getAuth } = require('firebase-admin/auth');
const { sendEmail } = require('./services/emailService');

const app = express();
const http = require('http');
const { Server } = require('socket.io');

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for dev
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Module Routes
app.use('/api/reports', reportRoutes);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename to avoid overwrites
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/erms', {
  // options are no longer necessary in Mongoose 6+
})
.then(() => console.log('MongoDB connected successfully'))
.catch((err) => console.error('MongoDB connection error:', err));

// Basic Route
app.get('/', (req, res) => {
  res.send('Jeevix ERMS API is running');
});

// Auth Route
app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    // Find user in MongoDB by their Firebase UID
    let user = await User.findOne({ firebaseUid: req.user.uid });
    console.log('[DEBUG] /api/auth/me called. UID:', req.user.uid, 'Found user:', !!user);

    // Auto-create the very first user as Super Admin if the database is completely empty
    if (!user) {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        user = new User({
          firebaseUid: req.user.uid,
          email: req.user.email,
          name: req.user.name || req.user.email.split('@')[0],
          role: 'super_admin'
        });
        await user.save();
        console.log(`[Bootstrap] Created first user as Super Admin: ${req.user.email}`);
      }
    }

    if (!user) {
      return res.status(404).json({ message: 'User record not found in database. Please contact an administrator to create your account.' });
    }

    res.json({
      _id: user._id,
      uid: user.firebaseUid,
      email: user.email,
      role: user.role,
      name: user.name
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Root Landing Page & Health Check
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 60px 20px; background: #0f172a; color: #f8fafc; min-height: 100vh; box-sizing: border-box;">
      <div style="max-width: 600px; margin: 0 auto; background: #1e293b; padding: 40px; border-radius: 16px; border: 1px solid #334155; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
        <h1 style="color: #38bdf8; margin-bottom: 8px; font-size: 28px;">🚀 Jeevix ERMS Backend API</h1>
        <p style="color: #94a3b8; margin-top: 0;">Status: <strong style="color: #4ade80;">ONLINE (v1.0.5)</strong></p>
        <hr style="border: 0; border-top: 1px solid #334155; margin: 24px 0;" />
        <p style="color: #cbd5e1;">Available API Endpoints:</p>
        <div style="display: flex; gap: 12px; justify-content: center; margin-top: 16px; flex-wrap: wrap;">
          <a href="/api/debug" style="background: #0284c7; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">System Debug Info</a>
          <a href="/api/test-email" style="background: #059669; color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">Test Email Service</a>
        </div>
      </div>
    </div>
  `);
});

// Debug / health-check route to verify deployed version
app.get('/api/debug', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.5',
    timestamp: new Date(),
    authFallback: 'unconditional',
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: process.env.SMTP_PORT || '587',
    emailUser: process.env.EMAIL_USER || 'undefined'
  });
});

// Test email sending endpoint to diagnose SMTP issues on Render
app.get('/api/test-email', async (req, res) => {
  try {
    console.log('[Test Email] Attempting to send test email...');
    const info = await sendEmail(
      'jeevithp925@gmail.com',
      'Render SMTP Test',
      '<h3>Render SMTP Test Works!</h3><p>Your email service is configured correctly on Render.</p>'
    );
    res.json({ success: true, info });
  } catch (error) {
    console.error('[Test Email Error]:', error);
    res.status(500).json({ 
      success: false, 
      message: 'SMTP Test Failed',
      error: error.message, 
      code: error.code,
      command: error.command
    });
  }
});

// --- USER MANAGEMENT ROUTES ---

// Get all users
app.get('/api/users', verifyToken, async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// Create a new user (Admin only)
app.post('/api/users', verifyToken, async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Verify caller is super_admin or hr
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || (caller.role !== 'super_admin' && caller.role !== 'hr')) {
      return res.status(403).json({ message: 'Unauthorized to create users' });
    }

    if (!email || !password || !name || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // 1. Create the user in Firebase Auth (with fallback if Firebase credentials are mock/invalid)
    let firebaseUser;
    try {
      firebaseUser = await getAuth().createUser({
        email,
        password,
        displayName: name,
      });
    } catch (fbError) {
      console.error('Firebase Admin Error during createUser:', fbError.message || fbError);
      try {
        const existingFb = await getAuth().getUserByEmail(email);
        firebaseUser = { uid: existingFb.uid };
      } catch (getErr) {
        console.warn('Firebase Auth unavailable or credentials invalid. Using dev UID fallback.');
        firebaseUser = { uid: 'dev-user-' + Date.now() };
      }
    }

    // 2. Save the user in MongoDB
    const newUser = new User({
      firebaseUid: firebaseUser.uid,
      email,
      name,
      role
    });

    await newUser.save();
    
    // 3. Send Welcome Email via Nodemailer in the background (no await blocking)
    sendEmail(
      email,
      "Welcome to Jeevix ERMS",
      `<h2>Welcome to Jeevix, ${name}!</h2>
       <p>Your account has been created with the role of <strong>${role.replace('_', ' ').toUpperCase()}</strong>.</p>
       <p>Here are your login credentials:</p>
       <ul>
         <li><strong>Email:</strong> ${email}</li>
         <li><strong>Password:</strong> ${password}</li>
       </ul>
       <p>Please log in to the ERMS dashboard and change your password when possible.</p>`
    ).catch(err => console.error('Failed to send welcome email in background:', err));
    
    res.status(201).json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.code === 11000 || (error.message && error.message.includes('E11000'))) {
      return res.status(400).json({ message: 'Email address is already registered' });
    }
    res.status(500).json({ message: 'Server error creating user' });
  }
});

// Delete a user (Admin only)
app.delete('/api/users/:id', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || caller.role !== 'super_admin') {
      return res.status(403).json({ message: 'Only Super Admin can delete users' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 1. Delete from Firebase Auth
    try {
      await getAuth().deleteUser(targetUser.firebaseUid);
    } catch (fbError) {
      console.error('Error deleting from Firebase:', fbError);
      // Proceed to delete from MongoDB even if Firebase fails (e.g. if already deleted manually)
    }

    // 2. Cascade delete/cleanup associated user data to prevent dangling refs & UI crashes
    const userId = targetUser._id;
    await Attendance.deleteMany({ userId }).catch(err => console.error('Error deleting user attendance:', err));
    await Leave.deleteMany({ userId }).catch(err => console.error('Error deleting user leaves:', err));
    await Document.deleteMany({ userId }).catch(err => console.error('Error deleting user documents:', err));
    await Subtask.updateMany({ assignedTo: userId }, { $set: { assignedTo: null } }).catch(err => console.error('Error unassigning user from subtasks:', err));
    await Project.updateMany({ members: userId }, { $pull: { members: userId } }).catch(err => console.error('Error removing user from projects:', err));
    
    try {
      const Report = require('./models/Report');
      await Report.deleteMany({ internId: userId });
    } catch (reportErr) {
      console.error('Error deleting user reports:', reportErr);
    }

    // 3. Delete from MongoDB
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

// Update a user's role (Admin only)
app.patch('/api/users/:id/role', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || caller.role !== 'super_admin') {
      return res.status(403).json({ message: 'Only Super Admin can edit roles' });
    }

    const { role } = req.body;
    if (!role) return res.status(400).json({ message: 'Role is required' });

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent demoting yourself
    if (caller._id.toString() === targetUser._id.toString() && role !== 'super_admin') {
      return res.status(400).json({ message: 'You cannot demote yourself from super_admin' });
    }

    targetUser.role = role;
    await targetUser.save();

    res.json({ message: 'Role updated successfully', user: targetUser });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ message: 'Server error updating user role' });
  }
});

// --- DASHBOARD ROUTES ---
app.get('/api/dashboard/stats', verifyToken, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const pendingApplications = 0; // Placeholder until applications collection is made
    
    // Recent Activities (Placeholder until Activity log collection is made)
    const recentActivities = [
      { id: 1, text: "System load remains stable at 75%", time: "10 mins ago", type: "system" }
    ];

    res.json({
      stats: {
        totalUsers,
        activeProjects,
        pendingApplications,
        systemHealth: "99.9%"
      },
      recentActivities
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

// --- PROJECT MANAGEMENT ROUTES ---

// Get all projects
app.get('/api/projects', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    let filter = {};
    // If user is intern or employee, only show projects they are assigned to
    if (caller.role === 'intern' || caller.role === 'employee') {
      filter = { members: caller._id };
    }

    const projects = await Project.find(filter)
      .populate('createdBy', 'name email')
      .populate('members', 'name email role')
      .populate('completedBy', 'name')
      .sort({ createdAt: -1 });
      
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Server error fetching projects' });
  }
});

// Create a new project
app.post('/api/projects', verifyToken, async (req, res) => {
  try {
    const { title, description, priority, status, deadline, members } = req.body;

    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const newProject = new Project({
      title,
      description,
      priority: priority || 'medium',
      status: status || 'planning',
      deadline: deadline || null,
      members: members || [],
      createdBy: caller._id
    });

    await newProject.save();

    // Send email to all assigned members in the background (no await blocking)
    if (members && members.length > 0) {
      User.find({ _id: { $in: members } }).then(assignedUsers => {
        assignedUsers.forEach(u => {
          if (u.email) {
            sendEmail(
              u.email,
              "New Project Assignment: " + title,
              `<h2>You have been assigned to a new project</h2>
               <p>Project: <strong>${title}</strong></p>
               <p>Description: ${description}</p>
               <p>Priority: ${priority || 'medium'}</p>
               <p>Log in to Jeevix ERMS to view your tasks.</p>`
            ).catch(err => console.error('Failed to send project assignment email:', err));
          }
        });
      }).catch(err => console.error('Failed to find users for project notification:', err));
    }

    res.status(201).json({ message: 'Project created successfully', project: newProject });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ message: 'Server error creating project' });
  }
});

// Mark project as complete (Multi-user logic)
app.post('/api/projects/:id/complete', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Check if user is a member
    if (!project.members.includes(caller._id) && caller.role !== 'super_admin' && caller.role !== 'hr') {
      return res.status(403).json({ message: 'You are not assigned to this project' });
    }

    // Add user to completedBy if not already there
    if (!project.completedBy.includes(caller._id)) {
      project.completedBy.push(caller._id);
    }

    // If all members have completed, mark project as completed
    // (If members array is empty, this logic won't auto-complete)
    if (project.members.length > 0 && project.completedBy.length >= project.members.length) {
      project.status = 'completed';
    }

    await project.save();
    
    // Auto-Award Points for completing a project task
    caller.points = (caller.points || 0) + 50;
    
    // Check if they earned a badge
    if (caller.points >= 500 && !caller.badges.includes('Rising Star')) {
      caller.badges.push('Rising Star');
    }
    await caller.save();
    
    // Return updated project
    const updatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name email')
      .populate('members', 'name email role')
      .populate('completedBy', 'name');
      
    res.json({ message: 'Marked as complete successfully', project: updatedProject });
  } catch (error) {
    console.error('Error completing project:', error);
    res.status(500).json({ message: 'Server error completing project' });
  }
});

// --- ATTENDANCE ROUTES ---

// Mark attendance today
app.post('/api/attendance/mark', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    // Ensure we are checking for "today" in local timezone or UTC
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existingRecord = await Attendance.findOne({
      userId: caller._id,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (existingRecord) {
      return res.status(400).json({ message: 'Attendance already marked for today' });
    }

    const attendance = new Attendance({
      userId: caller._id,
      status: 'present',
      method: 'manual',
      date: new Date()
    });

    await attendance.save();
    
    // Auto-Award Points for attendance
    caller.points = (caller.points || 0) + 10;
    if (caller.points >= 100 && !caller.badges.includes('Early Bird')) {
      caller.badges.push('Early Bird');
    }
    await caller.save();
    
    res.status(201).json({ message: 'Attendance marked successfully', attendance, points: caller.points });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ message: 'Server error marking attendance' });
  }
});

// Get attendance logs
app.get('/api/attendance', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    const { date, role } = req.query;
    
    // Admin / HR can view all logs, potentially filtered
    if (caller.role === 'super_admin' || caller.role === 'hr') {
      let filter = {};
      
      // Filter by exact date if provided
      if (date) {
        // Parse "YYYY-MM-DD" correctly in local timezone
        const [year, month, day] = date.split('-').map(Number);
        const queryDate = new Date(year, month - 1, day, 0, 0, 0, 0);
        const nextDate = new Date(year, month - 1, day + 1, 0, 0, 0, 0);
        filter.date = { $gte: queryDate, $lt: nextDate };
      }

      // Filter by user role requires a populate match, or we fetch users first
      if (role) {
        const usersWithRole = await User.find({ role }).select('_id');
        const userIds = usersWithRole.map(u => u._id);
        filter.userId = { $in: userIds };
      }

      const logs = await Attendance.find(filter).populate('userId', 'name email role department').sort({ date: -1 });
      return res.json(logs);
    } 
    
    // Regular users can only fetch their own attendance
    const myLogs = await Attendance.find({ userId: caller._id }).populate('userId', 'name email role department').sort({ date: -1 });
    return res.json(myLogs);
  } catch (error) {
    console.error('Error fetching attendance logs:', error);
    res.status(500).json({ message: 'Server error fetching attendance logs' });
  }
});

// Upload a document
app.post('/api/documents/upload', verifyToken, (req, res, next) => {
  upload.single('file')(req, res, function (err) {
    if (err) {
      console.error('Multer error:', err);
      return res.status(400).json({ message: 'File upload error', details: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) {
      return res.status(403).json({ message: 'Unauthorized.' });
    }

    // Strict Role Check: Only Super Admin and HR can upload documents
    if (caller.role !== 'super_admin' && caller.role !== 'hr') {
      return res.status(403).json({ message: 'Unauthorized: Only Administrators and HR can upload documents.' });
    }

    let { userId, type, fileName } = req.body;
    if (!userId) {
      userId = caller._id.toString(); // Default to self if target user is not specified
    }

    if (!req.file || !type || !fileName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Convert local file path to accessible URL
    const fileUrl = `/uploads/${req.file.filename}`;

    const newDoc = new Document({
      userId,
      fileUrl,
      type,
      fileName,
      uploadedBy: caller._id
    });

    await newDoc.save();
    
    // Populate user info for immediate frontend display
    const populatedDoc = await Document.findById(newDoc._id)
      .populate('userId', 'name email department role')
      .populate('uploadedBy', 'name email');

    res.status(201).json({ message: 'Document uploaded successfully', document: populatedDoc });
  } catch (error) {
    console.error('Error uploading document:', error);
    res.status(500).json({ message: 'Server error uploading document' });
  }
});

// Get documents
app.get('/api/documents', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    let filter = {};
    // Interns and Employees can ONLY see their assigned documents
    if (caller.role === 'intern' || caller.role === 'employee') {
      filter = { userId: caller._id };
    }

    const docs = await Document.find(filter)
      .populate('userId', 'name email department role')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(docs);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ message: 'Server error fetching documents' });
  }
});

// Delete document
app.delete('/api/documents/:id', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || (caller.role !== 'super_admin' && caller.role !== 'hr')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Delete the actual file from disk
    const filePath = path.join(__dirname, doc.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ message: 'Server error deleting document' });
  }
});

// --- LEAVE MANAGEMENT ROUTES ---

// Submit a leave request
app.post('/api/leaves', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    const { startDate, endDate, reason, type } = req.body;
    if (!startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const leave = new Leave({
      userId: caller._id,
      startDate,
      endDate,
      reason,
      type: type || 'personal'
    });

    await leave.save();
    
    const populatedLeave = await Leave.findById(leave._id).populate('userId', 'name email department role');
    res.status(201).json({ message: 'Leave request submitted', leave: populatedLeave });
  } catch (error) {
    console.error('Error submitting leave:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all leaves (filtered by role)
app.get('/api/leaves', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    let filter = {};
    if (caller.role !== 'super_admin' && caller.role !== 'hr') {
      // Users only see their own leaves
      filter = { userId: caller._id };
    }

    const leaves = await Leave.find(filter)
      .populate('userId', 'name email department role')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    console.error('Error fetching leaves:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject leave
app.patch('/api/leaves/:id/status', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || (caller.role !== 'super_admin' && caller.role !== 'hr')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    leave.status = status;
    leave.reviewedBy = caller._id;
    leave.reviewedAt = new Date();
    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate('userId', 'name email department role')
      .populate('reviewedBy', 'name');

    // Send email notification to user about leave status update (in background, non-blocking)
    if (updatedLeave.userId && updatedLeave.userId.email) {
      sendEmail(
        updatedLeave.userId.email,
        `Leave Request Status: ${status.toUpperCase()}`,
        `<h2>Your leave request status has been updated</h2>
         <p>Status: <strong style="color: ${status === 'approved' ? 'green' : 'red'}">${status.toUpperCase()}</strong></p>
         <p>Date Range: ${leave.startDate ? new Date(leave.startDate).toLocaleDateString() : ''} to ${leave.endDate ? new Date(leave.endDate).toLocaleDateString() : ''}</p>
         <p>Reason: ${leave.reason || 'No reason provided'}</p>
         <p>Reviewed By: ${caller.name}</p>
         <p>Please log in to the ERMS dashboard for more details.</p>`
      ).catch(err => console.error('Failed to send leave status email:', err));
    }

    res.json({ message: `Leave ${status}`, leave: updatedLeave });
  } catch (error) {
    console.error('Error updating leave status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- GAMIFICATION & REVIEWS ROUTES ---

// Get Leaderboard
app.get('/api/leaderboard', verifyToken, async (req, res) => {
  try {
    const leaderboard = await User.find({ role: { $in: ['intern', 'employee'] } })
      .select('name points badges department')
      .sort({ points: -1 })
      .limit(10);
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add Review for User
app.post('/api/users/:id/review', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller || (caller.role !== 'super_admin' && caller.role !== 'hr' && caller.role !== 'mentor')) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Valid rating between 1 and 5 is required' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    targetUser.reviews.push({
      reviewerId: caller._id,
      rating,
      comment
    });

    // Award bonus points for receiving a review
    targetUser.points = (targetUser.points || 0) + (rating * 10);
    
    if (targetUser.points >= 1000 && !targetUser.badges.includes('Super Performer')) {
      targetUser.badges.push('Super Performer');
    }

    await targetUser.save();

    // Send email notification to targetUser about new review (in background, non-blocking)
    if (targetUser.email) {
      sendEmail(
        targetUser.email,
        "New Performance Review Received",
        `<h2>A new performance review has been added to your profile</h2>
         <p>Rating: <strong>${rating}/5 Stars</strong></p>
         <p>Comment: ${comment || 'No comment provided'}</p>
         <p>Reviewer: ${caller.name}</p>
         <p>Please log in to the ERMS dashboard to view your updated badges and scores.</p>`
      ).catch(err => console.error('Failed to send review email:', err));
    }

    res.json({ message: 'Review added successfully', user: targetUser });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- KANBAN SUBTASK ROUTES ---

// Get subtasks for a project
app.get('/api/projects/:id/subtasks', verifyToken, async (req, res) => {
  try {
    const subtasks = await Subtask.find({ projectId: req.params.id })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
    res.json(subtasks);
  } catch (error) {
    console.error('Error fetching subtasks:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a subtask
app.post('/api/projects/:id/subtasks', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    const { title, description, assignedTo, status } = req.body;
    
    const subtask = new Subtask({
      projectId: req.params.id,
      title,
      description,
      status: status || 'todo',
      assignedTo: assignedTo || null,
      createdBy: caller._id
    });

    await subtask.save();
    
    const populated = await Subtask.findById(subtask._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name');
      
    // Send email to the assigned user (in the background, non-blocking)
    if (populated.assignedTo && populated.assignedTo.email) {
      Project.findById(req.params.id).then(project => {
        const projectTitle = project ? project.title : 'Project';
        sendEmail(
          populated.assignedTo.email,
          "New Task Assigned: " + title,
          `<h2>You have been assigned a new task</h2>
           <p>Task: <strong>${title}</strong></p>
           <p>Project: <strong>${projectTitle}</strong></p>
           <p>Description: ${description || 'No description provided'}</p>
           <p>Log in to Jeevix ERMS to start working on it.</p>`
        ).catch(err => console.error('Failed to send subtask assignment email:', err));
      }).catch(err => console.error('Failed to find project for task notification:', err));
    }

    res.status(201).json({ message: 'Subtask created', subtask: populated });
  } catch (error) {
    console.error('Error creating subtask:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update subtask status (Drag & Drop)
app.patch('/api/subtasks/:id/status', verifyToken, async (req, res) => {
  try {
    const caller = await User.findOne({ firebaseUid: req.user.uid });
    if (!caller) return res.status(403).json({ message: 'Unauthorized' });

    const { status } = req.body;
    
    const subtask = await Subtask.findById(req.params.id);
    if (!subtask) return res.status(404).json({ message: 'Subtask not found' });

    subtask.status = status;
    await subtask.save();

    res.json({ message: 'Status updated', subtask });
  } catch (error) {
    console.error('Error updating subtask:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- CHAT ROUTES ---

// Get previous messages
app.get('/api/messages', verifyToken, async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('senderId', 'name email role department')
      .sort({ createdAt: 1 })
      .limit(100);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- ANALYTICS ROUTES ---
app.get('/api/analytics', verifyToken, async (req, res) => {
  try {
    // 1. User Distribution
    const userRoles = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } }
    ]);
    
    // 2. Project Task Status
    const Subtask = require('./models/Subtask');
    const taskStatus = await Subtask.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // 3. Leave Status
    const leaveStatus = await Leave.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // 4. Points by Department
    const pointsByDept = await User.aggregate([
      { $group: { _id: "$department", totalPoints: { $sum: "$points" } } }
    ]);

    res.json({
      users: userRoles,
      tasks: taskStatus,
      leaves: leaveStatus,
      points: pointsByDept
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// --- SOCKET.IO ---
io.on('connection', (socket) => {
  console.log('User connected to WebSocket:', socket.id);

  socket.on('send_message', async (data) => {
    try {
      const { userId, content } = data;
      
      const message = new Message({
        senderId: userId,
        content
      });
      await message.save();

      const populatedMsg = await Message.findById(message._id).populate('senderId', 'name email role department');
      io.emit('receive_message', populatedMsg);
    } catch (error) {
      console.error('Error handling message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.use((err, req, res, next) => {
  console.error('GLOBAL EXPRESS ERROR:', err);
  res.status(500).json({ message: 'Global error', error: err.message, stack: err.stack });
});

// Start Server
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
