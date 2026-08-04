const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const Document = require('../models/Document');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const { sendEmail } = require('../services/emailService');

// Upload a new document to Cloudinary
router.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
    try {
        const { type, fileName } = req.body;
        // The Cloudinary URL is returned in req.file.path
        const fileUrl = req.file ? req.file.path : 'https://mock.url/document.pdf'; 
        
        const caller = await User.findOne({ firebaseUid: req.user.uid });
        const targetUserId = req.body.userId || (caller ? caller._id : null);

        if (!targetUserId) {
            return res.status(400).json({ message: "Target user ID is required" });
        }

        const newDoc = new Document({
            userId: targetUserId,
            fileUrl,
            type: type || 'other',
            fileName: fileName || 'Uploaded Document',
            uploadedBy: caller ? caller._id : targetUserId
        });

        await newDoc.save();

        // Send email to target user in background (no await blocking)
        const targetUser = await User.findById(targetUserId);
        if (targetUser && targetUser.email) {
            sendEmail(
                targetUser.email,
                "New Document Uploaded to Your Profile",
                `<h2>A new document has been uploaded for you.</h2>
                 <p>Document Type: <strong>${(type || 'document').replace('_', ' ').toUpperCase()}</strong></p>
                 <p>File Name: ${fileName || 'Document'}</p>
                 <p>Please log in to the ERMS dashboard to view and download your document.</p>`
            ).catch(err => console.error('Failed to send document email:', err));
        }

        res.status(201).json({ message: "Document uploaded successfully", document: newDoc });
    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ message: "Error uploading document", error: err.message });
    }
});

// Get documents for a specific user
router.get('/user/:userId', verifyToken, async (req, res) => {
    try {
        const docs = await Document.find({ userId: req.params.userId }).populate('uploadedBy', 'name email');
        res.status(200).json(docs);
    } catch (err) {
        res.status(500).json({ message: "Error fetching user documents", error: err.message });
    }
});

// Get all documents (Filtered by Role)
router.get('/', verifyToken, async (req, res) => {
    try {
        const caller = await User.findOne({ firebaseUid: req.user.uid });
        if (!caller) return res.status(403).json({ message: 'Unauthorized' });

        let filter = {};
        if (caller.role !== 'super_admin' && caller.role !== 'hr') {
            filter.userId = caller._id;
        }

        const docs = await Document.find(filter).populate('userId', 'name email').populate('uploadedBy', 'name');
        res.status(200).json(docs);
    } catch (err) {
        res.status(500).json({ message: "Error fetching documents" });
    }
});

module.exports = router;
