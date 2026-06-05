const Activity = require('../models/Activity');
const activityBus = require('./activityBus');

const logActivity = async ({ type, title, description = '', actor = null, metadata = {} }) => {
  const entry = await Activity.create({
    type,
    title,
    description,
    actorId: actor?._id || null,
    actorName: actor?.name || 'System',
    metadata,
  });

  const payload = {
    _id: entry._id,
    type: entry.type,
    title: entry.title,
    description: entry.description,
    actorName: entry.actorName,
    metadata: entry.metadata,
    createdAt: entry.createdAt,
  };

  activityBus.emit('activity', payload);
  return payload;
};

module.exports = { logActivity };
