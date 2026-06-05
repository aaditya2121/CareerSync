const Notification = require('../models/Notification');
const { createDeadlineReminderNotifications } = require('../utils/notificationService');

const listNotifications = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const unread = await Notification.countDocuments({ userId: req.user._id, read: false });
    res.json({ unread, items: notifications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.read = true;
    notification.readAt = new Date();
    await notification.save();

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true, readAt: new Date() } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const runDeadlineReminderJob = async (req, res) => {
  try {
    const result = await createDeadlineReminderNotifications();
    res.json({ message: 'Deadline reminder job executed', ...result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  listNotifications,
  markAsRead,
  markAllAsRead,
  runDeadlineReminderJob,
};
