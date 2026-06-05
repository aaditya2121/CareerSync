const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { APPLICATION_STATUSES } = require('../config/statuses');
const { logActivity } = require('../utils/activityLogger');
const { sendApplicationStatusNotification } = require('../utils/notificationService');

const applicationPopulate = [
  { path: 'studentId', select: 'name email' },
  {
    path: 'jobId',
    select: 'companyName companyLogo companyWebsite companyDomain role salary deadline description status type location skills eligibility companyId',
    populate: { path: 'companyId' },
  },
  { path: 'history.changedBy', select: 'name email role' },
];

const applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: 'Job ID is required' });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const jobStatus = job.status || 'Live';
    if (jobStatus !== 'Live') {
      return res.status(400).json({ message: 'This job is not accepting applications' });
    }

    if (new Date(job.deadline) < new Date()) {
      return res.status(400).json({ message: 'Application deadline has passed' });
    }

    const existingApp = await Application.findOne({ studentId: req.user._id, jobId });
    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = await Application.create({
      studentId: req.user._id,
      jobId,
      coverLetter: coverLetter || '',
      status: 'Applied',
      history: [
        {
          status: 'Applied',
          changedAt: new Date(),
          changedBy: req.user._id,
          note: 'Application submitted',
        },
      ],
    });

    await application.populate(applicationPopulate);

    await logActivity({
      type: 'application.created',
      title: `${req.user.name} applied for ${application.jobId?.role}`,
      description: `${application.jobId?.companyName || 'Unknown company'} • Applied`,
      actor: req.user,
      metadata: { applicationId: application._id, jobId },
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }
    res.status(500).json({ message: error.message });
  }
};

const getApplications = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query = { studentId: req.user._id };
    }

    const applications = await Application.find(query).populate(applicationPopulate).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    application.history.push({
      status,
      changedAt: new Date(),
      changedBy: req.user._id,
      note: note || `Status changed to ${status}`,
    });
    await application.save();

    await application.populate(applicationPopulate);

    await logActivity({
      type: 'application.status_changed',
      title: `Application moved to ${status}`,
      description: `${application.studentId?.name || 'Student'} • ${application.jobId?.role || 'Role'}`,
      actor: req.user,
      metadata: { applicationId: application._id, status },
    });

    if (application.studentId?._id) {
      await sendApplicationStatusNotification({
        application,
        student: application.studentId,
      });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addApplicationNote = async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({ message: 'Note is required' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.history.push({
      status: application.status,
      changedAt: new Date(),
      changedBy: req.user._id,
      note: note.trim(),
    });

    await application.save();
    await application.populate(applicationPopulate);

    await logActivity({
      type: 'application.note_added',
      title: `Stage note added on ${application.status}`,
      description: note.trim(),
      actor: req.user,
      metadata: { applicationId: application._id },
    });

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const bulkUpdateApplicationStatus = async (req, res) => {
  try {
    const { ids, status, note } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Application IDs are required' });
    }

    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const applications = await Application.find({ _id: { $in: ids } });
    for (const application of applications) {
      application.status = status;
      application.history.push({
        status,
        changedAt: new Date(),
        changedBy: req.user._id,
        note: note || `Bulk status change to ${status}`,
      });
      await application.save();
    }

    const updated = await Application.find({ _id: { $in: ids } })
      .populate(applicationPopulate)
      .sort({ createdAt: -1 });

    await logActivity({
      type: 'application.bulk_status',
      title: `Bulk update: ${updated.length} application(s) moved to ${status}`,
      description: note || 'Bulk stage transition',
      actor: req.user,
      metadata: { ids, status },
    });

    res.json({ message: 'Application statuses updated', applications: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name email role createdAt resume.fileName resume.mimeType resume.size resume.updatedAt')
      .sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalJobs = await (require('../models/Job')).countDocuments({
      $or: [{ status: 'Live' }, { status: { $exists: false } }],
    });
    const totalJobsAll = await (require('../models/Job')).countDocuments();
    const totalApplications = await Application.countDocuments();
    const selected = await Application.countDocuments({ status: 'Selected' });
    const rejected = await Application.countDocuments({ status: 'Rejected' });
    const applied = await Application.countDocuments({ status: 'Applied' });
    const shortlisted = await Application.countDocuments({ status: 'Shortlisted' });
    const interview = await Application.countDocuments({ status: 'Interview' });

    const perJob = await Application.aggregate([
      { $group: { _id: '$jobId', count: { $sum: 1 } } },
      { $lookup: { from: 'jobs', localField: '_id', foreignField: '_id', as: 'job' } },
      { $unwind: '$job' },
      {
        $project: {
          companyName: '$job.companyName',
          role: '$job.role',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalStudents,
      totalJobs,
      totalJobsAll,
      totalApplications,
      selected,
      rejected,
      applied,
      shortlisted,
      interview,
      perJob,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyForJob,
  getApplications,
  updateApplicationStatus,
  addApplicationNote,
  bulkUpdateApplicationStatus,
  getAllStudents,
  getAnalytics,
};
