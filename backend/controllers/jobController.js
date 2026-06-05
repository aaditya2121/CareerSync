const Job = require('../models/Job');
const Company = require('../models/Company');
const { JOB_STATUSES } = require('../config/statuses');
const { logActivity } = require('../utils/activityLogger');
const { normalizeDomain, buildLogoUrl } = require('./companyController');
const { sendJobLiveNotifications } = require('../utils/notificationService');

const resolveCompany = async ({ companyId, companyName, companyWebsite, companyDomain, companyLogo }) => {
  if (companyId) {
    const existing = await Company.findById(companyId);
    if (existing) return existing;
  }

  if (!companyName) return null;

  const existingByName = await Company.findOne({ name: new RegExp(`^${companyName}$`, 'i') });
  if (existingByName) return existingByName;

  const domain = normalizeDomain(companyDomain || companyWebsite || '');
  const created = await Company.create({
    name: companyName.trim(),
    domain,
    website: companyWebsite || '',
    logoUrl: buildLogoUrl(domain, companyLogo || ''),
    verified: false,
    isHiring: true,
  });

  return created;
};

const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('postedBy', 'name email')
      .populate('companyId')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email').populate('companyId');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createJob = async (req, res) => {
  try {
    const {
      companyName,
      companyId,
      companyWebsite,
      companyDomain,
      companyLogo,
      role,
      salary,
      description,
      deadline,
      location,
      type,
      status,
      skills,
      eligibility,
    } = req.body;

    if (!companyName || !role || !salary || !description || !deadline) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const resolvedCompany = await resolveCompany({ companyId, companyName, companyWebsite, companyDomain, companyLogo });

    const job = await Job.create({
      companyName: resolvedCompany?.name || companyName,
      companyId: resolvedCompany?._id || null,
      companyDomain: resolvedCompany?.domain || normalizeDomain(companyDomain || companyWebsite || ''),
      companyWebsite: resolvedCompany?.website || companyWebsite || '',
      companyLogo: resolvedCompany?.logoUrl || buildLogoUrl(normalizeDomain(companyDomain || companyWebsite || ''), companyLogo || ''),
      role,
      salary,
      description,
      deadline,
      location,
      type,
      status: JOB_STATUSES.includes(status) ? status : 'Live',
      skills: Array.isArray(skills) ? skills : [],
      eligibility: eligibility || '',
      postedBy: req.user._id,
    });

    const populatedJob = await Job.findById(job._id).populate('postedBy', 'name email').populate('companyId');

    await logActivity({
      type: 'job.created',
      title: `Job posted: ${populatedJob.role} at ${populatedJob.companyName}`,
      description: `${populatedJob.status} • ${populatedJob.type}`,
      actor: req.user,
      metadata: { jobId: populatedJob._id, companyId: populatedJob.companyId?._id || null },
    });

    if ((populatedJob.status || 'Live') === 'Live') {
      await sendJobLiveNotifications(populatedJob);
    }

    res.status(201).json(populatedJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (req.body.status && !JOB_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ message: 'Invalid job status value' });
    }

    const payload = { ...req.body };
    const previousStatus = job.status || 'Live';

    if (payload.companyId || payload.companyName) {
      const resolvedCompany = await resolveCompany(payload);
      if (resolvedCompany) {
        payload.companyId = resolvedCompany._id;
        payload.companyName = resolvedCompany.name;
        payload.companyDomain = resolvedCompany.domain;
        payload.companyWebsite = resolvedCompany.website;
        payload.companyLogo = resolvedCompany.logoUrl;
      }
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate('postedBy', 'name email').populate('companyId');

    await logActivity({
      type: 'job.updated',
      title: `Job updated: ${updated.role} at ${updated.companyName}`,
      description: `${updated.status} • ${updated.type}`,
      actor: req.user,
      metadata: { jobId: updated._id, companyId: updated.companyId?._id || null },
    });

    const nextStatus = updated.status || 'Live';
    if (previousStatus !== 'Live' && nextStatus === 'Live') {
      await sendJobLiveNotifications(updated);
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    await job.deleteOne();

    await logActivity({
      type: 'job.deleted',
      title: `Job deleted: ${job.role} at ${job.companyName}`,
      description: 'Job posting removed',
      actor: req.user,
      metadata: { jobId: job._id },
    });

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const bulkUpdateJobStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Job IDs are required' });
    }

    if (!JOB_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid job status value' });
    }

    await Job.updateMany({ _id: { $in: ids } }, { $set: { status } });
    const updatedJobs = await Job.find({ _id: { $in: ids } })
      .populate('postedBy', 'name email')
      .populate('companyId')
      .sort({ createdAt: -1 });

    await logActivity({
      type: 'job.bulk_status',
      title: `Bulk job update: ${updatedJobs.length} job(s) moved to ${status}`,
      description: 'Bulk lifecycle change',
      actor: req.user,
      metadata: { ids, status },
    });

    res.json({ message: 'Job statuses updated', jobs: updatedJobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob, bulkUpdateJobStatus };
