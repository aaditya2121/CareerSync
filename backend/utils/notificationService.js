const Notification = require('../models/Notification');
const User = require('../models/User');
const Application = require('../models/Application');
const { sendEmailViaHook } = require('./emailHook');

const sendNotification = async ({ userId, type, title, message = '', link = '', metadata = {}, email = null }) => {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    link,
    metadata,
  });

  let emailRecipient = email;
  if (!emailRecipient) {
    const user = await User.findById(userId).select('email').lean();
    emailRecipient = user?.email || null;
  }

  const subject = `[CareerSync] ${title}`;
  const text = `${title}\n\n${message}${link ? `\n\nOpen: ${link}` : ''}`;

  const emailResult = await sendEmailViaHook({
    to: emailRecipient,
    subject,
    text,
    metadata: { ...metadata, notificationId: notification._id },
  });

  notification.delivery = {
    emailAttemptedAt: new Date(),
    emailDeliveredAt: emailResult.ok ? new Date() : null,
    emailError: emailResult.ok ? '' : emailResult.reason || 'Unknown error',
  };
  await notification.save();

  return notification;
};

const sendToRole = async ({ role, type, title, message = '', link = '', metadata = {} }) => {
  const users = await User.find({ role }).select('_id email').lean();
  const tasks = users.map((user) =>
    sendNotification({
      userId: user._id,
      email: user.email,
      type,
      title,
      message,
      link,
      metadata,
    })
  );
  return Promise.all(tasks);
};

const sendJobLiveNotifications = async (job) => {
  return sendToRole({
    role: 'student',
    type: 'job.live',
    title: `New role: ${job.role} at ${job.companyName}`,
    message: `${job.type} | Deadline ${new Date(job.deadline).toLocaleDateString('en-IN')}`,
    link: '/jobs',
    metadata: { jobId: job._id, companyId: job.companyId || null },
  });
};

const sendApplicationStatusNotification = async ({ application, student }) => {
  return sendNotification({
    userId: student._id,
    email: student.email,
    type: 'application.status_changed',
    title: `Application update: ${application.status}`,
    message: `${application.jobId?.role || 'Your role'} at ${application.jobId?.companyName || 'Company'} moved to ${application.status}`,
    link: '/applications',
    metadata: {
      applicationId: application._id,
      jobId: application.jobId?._id || application.jobId,
      status: application.status,
    },
  });
};

const createDeadlineReminderNotifications = async () => {
  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const liveJobs = await require('../models/Job')
    .find({ status: 'Live', deadline: { $gte: now, $lte: threeDaysFromNow } })
    .select('_id role companyName deadline')
    .lean();

  if (!liveJobs.length) {
    return { jobsEvaluated: 0, sent: 0 };
  }

  const students = await User.find({ role: 'student' }).select('_id email').lean();
  let sent = 0;

  for (const student of students) {
    const appliedJobIds = await Application.find({ studentId: student._id, jobId: { $in: liveJobs.map((job) => job._id) } })
      .select('jobId')
      .lean();
    const appliedSet = new Set(appliedJobIds.map((item) => String(item.jobId)));

    for (const job of liveJobs) {
      if (appliedSet.has(String(job._id))) continue;

      const reminderKey = `${student._id}:${job._id}:deadline`;
      const exists = await Notification.exists({
        userId: student._id,
        type: 'job.deadline_reminder',
        'metadata.reminderKey': reminderKey,
      });
      if (exists) continue;

      await sendNotification({
        userId: student._id,
        email: student.email,
        type: 'job.deadline_reminder',
        title: `Deadline approaching: ${job.role}`,
        message: `${job.companyName} closes on ${new Date(job.deadline).toLocaleDateString('en-IN')}`,
        link: '/jobs',
        metadata: { jobId: job._id, reminderKey },
      });
      sent += 1;
    }
  }

  return { jobsEvaluated: liveJobs.length, sent };
};

module.exports = {
  sendNotification,
  sendToRole,
  sendJobLiveNotifications,
  sendApplicationStatusNotification,
  createDeadlineReminderNotifications,
};
