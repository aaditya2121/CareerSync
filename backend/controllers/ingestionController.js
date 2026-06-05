const fs = require('fs/promises');
const path = require('path');
const Company = require('../models/Company');
const Job = require('../models/Job');
const User = require('../models/User');
const { normalizeDomain, buildLogoUrl } = require('./companyController');
const { sendJobLiveNotifications } = require('../utils/notificationService');
const { logActivity } = require('../utils/activityLogger');

const resolveDeadline = (deadlineInDays) => {
  const days = Number(deadlineInDays);
  const safeDays = Number.isFinite(days) ? days : 14;
  return new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000);
};

const parseFeed = async () => {
  const filePath = path.join(__dirname, '..', 'data', 'marketFeed.json');
  const raw = await fs.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const runIngestionSync = async (actor = null) => {
  const feed = await parseFeed();
  const admin = actor || (await User.findOne({ role: 'admin' }).lean());

  const result = {
    companiesCreated: 0,
    companiesUpdated: 0,
    jobsCreated: 0,
    jobsUpdated: 0,
    notificationsSent: 0,
  };

  for (const companyInput of feed) {
    const domain = normalizeDomain(companyInput.domain || companyInput.website || '');

    let company = await Company.findOne({ name: new RegExp(`^${companyInput.name}$`, 'i') });
    if (!company) {
      company = await Company.create({
        name: companyInput.name,
        domain,
        website: companyInput.website || '',
        logoUrl: buildLogoUrl(domain, companyInput.logoUrl || ''),
        industry: companyInput.industry || '',
        size: companyInput.size || '',
        headquarters: companyInput.headquarters || '',
        description: companyInput.description || '',
        isHiring: companyInput.isHiring !== false,
        verified: Boolean(companyInput.verified),
        lastSyncedAt: new Date(),
      });
      result.companiesCreated += 1;
    } else {
      company.domain = domain || company.domain;
      company.website = companyInput.website || company.website;
      company.logoUrl = buildLogoUrl(company.domain, companyInput.logoUrl || company.logoUrl);
      company.industry = companyInput.industry || company.industry;
      company.size = companyInput.size || company.size;
      company.headquarters = companyInput.headquarters || company.headquarters;
      company.description = companyInput.description || company.description;
      company.isHiring = companyInput.isHiring !== false;
      company.verified = Boolean(companyInput.verified);
      company.lastSyncedAt = new Date();
      await company.save();
      result.companiesUpdated += 1;
    }

    const jobs = Array.isArray(companyInput.jobs) ? companyInput.jobs : [];

    for (const jobInput of jobs) {
      const existingJob = await Job.findOne({
        companyId: company._id,
        role: jobInput.role,
        type: jobInput.type || 'Full-time',
      });

      const payload = {
        companyName: company.name,
        companyId: company._id,
        companyDomain: company.domain || '',
        companyWebsite: company.website || '',
        companyLogo: company.logoUrl || '',
        role: jobInput.role,
        salary: jobInput.salary || 'As per policy',
        description: jobInput.description || '',
        deadline: resolveDeadline(jobInput.deadlineInDays),
        location: jobInput.location || 'India',
        type: jobInput.type || 'Full-time',
        status: jobInput.status || 'Live',
        skills: Array.isArray(jobInput.skills) ? jobInput.skills : [],
        eligibility: jobInput.eligibility || '',
        postedBy: admin?._id || null,
      };

      if (!existingJob) {
        const created = await Job.create(payload);
        result.jobsCreated += 1;

        if ((created.status || 'Live') === 'Live') {
          const sent = await sendJobLiveNotifications(created);
          result.notificationsSent += sent.length;
        }
      } else {
        const wasLive = (existingJob.status || 'Live') === 'Live';
        Object.assign(existingJob, payload);
        await existingJob.save();
        result.jobsUpdated += 1;

        const isLive = (existingJob.status || 'Live') === 'Live';
        if (!wasLive && isLive) {
          const sent = await sendJobLiveNotifications(existingJob);
          result.notificationsSent += sent.length;
        }
      }
    }
  }

  await logActivity({
    type: 'ingestion.sync_completed',
    title: 'Market sync completed',
    description: `${result.companiesCreated + result.companiesUpdated} companies, ${result.jobsCreated + result.jobsUpdated} jobs processed`,
    actor: admin,
    metadata: result,
  });

  return result;
};

module.exports = { runIngestionSync };
