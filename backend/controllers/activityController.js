const Activity = require('../models/Activity');
const activityBus = require('../utils/activityBus');

const getActivities = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const activities = await Activity.find().sort({ createdAt: -1 }).limit(limit);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const streamActivities = async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  res.write(`event: ready\n`);
  res.write(`data: ${JSON.stringify({ ok: true, timestamp: new Date().toISOString() })}\n\n`);

  const sendActivity = (payload) => {
    res.write(`event: activity\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  activityBus.on('activity', sendActivity);

  const heartbeat = setInterval(() => {
    res.write(`event: ping\n`);
    res.write(`data: ${Date.now()}\n\n`);
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    activityBus.off('activity', sendActivity);
  });
};

module.exports = {
  getActivities,
  streamActivities,
};
