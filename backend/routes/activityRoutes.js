const express = require('express');
const router = express.Router();
const { getActivities, streamActivities } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getActivities);
router.get('/stream', protect, streamActivities);

module.exports = router;
