const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');
const { sendEmail } = require('../services/emailService');

// Intern submits a daily report
router.post('/', verifyToken, async (req, res) => {
    try {
        const caller = await User.findOne({ firebaseUid: req.user.uid });
        if (!caller || caller.role !== 'intern') {
            return res.status(403).json({ message: 'Only interns can submit reports' });
        }

        const { date, workDone, hoursWorked, challenges, tomorrowPlan } = req.body;
        
        const report = new Report({
            internId: caller._id,
            date: date || new Date(),
            workDone,
            hoursWorked,
            challenges,
            tomorrowPlan
        });

        await report.save();
        
        // Auto-award points for submitting report
        caller.points = (caller.points || 0) + 15;
        await caller.save();

        res.status(201).json({ message: 'Report submitted successfully', report });
    } catch (err) {
        console.error('Error submitting report:', err);
        res.status(500).json({ message: 'Error submitting report' });
    }
});

// Get reports (Interns see theirs, Mentors/HR/Admin see all)
router.get('/', verifyToken, async (req, res) => {
    try {
        const caller = await User.findOne({ firebaseUid: req.user.uid });
        if (!caller) return res.status(403).json({ message: 'Unauthorized' });

        let filter = {};
        if (caller.role === 'intern') {
            filter.internId = caller._id;
        }

        const reports = await Report.find(filter)
            .populate('internId', 'name email department')
            .populate('mentorReview.reviewedBy', 'name')
            .sort({ date: -1 });

        res.json(reports);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching reports' });
    }
});

// Mentor grades a report
router.patch('/:id/review', verifyToken, async (req, res) => {
    try {
        const caller = await User.findOne({ firebaseUid: req.user.uid });
        if (!caller || !['mentor', 'hr', 'super_admin'].includes(caller.role)) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        const { status, feedback, qualityScore } = req.body;
        
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).json({ message: 'Report not found' });

        report.mentorReview = {
            status,
            feedback,
            qualityScore,
            reviewedBy: caller._id,
            reviewedAt: new Date()
        };

        await report.save();

        // Automatically update the intern's total points based on quality score
        if (status === 'approved' && qualityScore) {
            const intern = await User.findById(report.internId);
            if (intern) {
                intern.points = (intern.points || 0) + (qualityScore * 5);
                await intern.save();
            }
        }

        const populated = await Report.findById(report._id)
            .populate('internId', 'name email')
            .populate('mentorReview.reviewedBy', 'name');

        // Send email to intern about report review (in background, non-blocking)
        if (populated.internId && populated.internId.email) {
            sendEmail(
                populated.internId.email,
                "Daily Report Reviewed: " + new Date(report.date).toLocaleDateString(),
                `<h2>Your daily report has been reviewed</h2>
                 <p>Status: <strong style="color: ${status === 'approved' ? 'green' : 'orange'}">${status.toUpperCase()}</strong></p>
                 <p>Quality Score: <strong>${qualityScore}/10</strong></p>
                 <p>Feedback: ${feedback || 'No feedback provided'}</p>
                 <p>Reviewed By: ${caller.name}</p>
                 <p>Please log in to the ERMS dashboard to check your updated points and reviews.</p>`
            ).catch(err => console.error('Failed to send report review email:', err));
        }

        res.json({ message: 'Report reviewed', report: populated });
    } catch (err) {
        console.error('Error reviewing report:', err);
        res.status(500).json({ message: 'Error reviewing report' });
    }
});

module.exports = router;
