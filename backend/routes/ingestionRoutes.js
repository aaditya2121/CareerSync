const express = require('express');
const router = express.Router();
const { getFeedPreview, syncMarketFeed } = require('../controllers/ingestionRouteController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/preview', protect, adminOnly, getFeedPreview);
router.post('/sync', protect, adminOnly, syncMarketFeed);

module.exports = router;
