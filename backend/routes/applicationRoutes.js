const express = require('express');
const router = express.Router();
const {
    applyForJob,
    getApplications,
    updateApplicationStatus,
    addApplicationNote,
    bulkUpdateApplicationStatus,
    getAllStudents,
    getAnalytics,
} = require('../controllers/applicationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/students', protect, adminOnly, getAllStudents);
router.get('/analytics', protect, adminOnly, getAnalytics);
router.put('/bulk-status', protect, adminOnly, bulkUpdateApplicationStatus);
router.get('/', protect, getApplications);
router.post('/', protect, applyForJob);
router.post('/:id/notes', protect, adminOnly, addApplicationNote);
router.put('/:id', protect, adminOnly, updateApplicationStatus);

module.exports = router;
