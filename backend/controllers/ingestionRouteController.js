const fs = require('fs/promises');
const path = require('path');
const { runIngestionSync } = require('./ingestionController');

const getFeedPreview = async (req, res) => {
  try {
    const filePath = path.join(__dirname, '..', 'data', 'marketFeed.json');
    const raw = await fs.readFile(filePath, 'utf8');
    const feed = JSON.parse(raw);
    res.json(feed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const syncMarketFeed = async (req, res) => {
  try {
    const result = await runIngestionSync(req.user);
    res.json({ message: 'Market feed synchronized', ...result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFeedPreview,
  syncMarketFeed,
};
