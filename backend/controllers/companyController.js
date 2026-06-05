const Company = require('../models/Company');
const Job = require('../models/Job');
const Activity = require('../models/Activity');
const { logActivity } = require('../utils/activityLogger');

const normalizeDomain = (input = '') => {
  if (!input) return '';
  try {
    const withProtocol = input.startsWith('http') ? input : `https://${input}`;
    return new URL(withProtocol).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return input.replace(/^www\./, '').toLowerCase();
  }
};

const buildLogoUrl = (domain, fallback = '') => {
  if (fallback) return fallback;
  if (!domain) return '';
  return `https://logo.clearbit.com/${domain}`;
};

const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ name: 1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCompanyDiscovery = async (req, res) => {
  try {
    const { q = '', industry = 'all', location = 'all', verified = 'all', hiring = 'all', sort = 'openings' } = req.query;

    const companyFilter = {};
    if (q) {
      companyFilter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { industry: { $regex: q, $options: 'i' } },
        { headquarters: { $regex: q, $options: 'i' } },
      ];
    }
    if (industry !== 'all') companyFilter.industry = { $regex: `^${industry}$`, $options: 'i' };
    if (verified !== 'all') companyFilter.verified = verified === 'true';
    if (hiring !== 'all') companyFilter.isHiring = hiring === 'true';

    const [companies, liveJobs, recentActivity] = await Promise.all([
      Company.find(companyFilter).lean(),
      Job.find({ $or: [{ status: 'Live' }, { status: { $exists: false } }] }).lean(),
      Activity.find().sort({ createdAt: -1 }).limit(400).lean(),
    ]);

    const jobBuckets = new Map();
    for (const job of liveJobs) {
      const idKey = job.companyId ? String(job.companyId) : null;
      const nameKey = (job.companyName || '').toLowerCase();

      if (idKey) {
        if (!jobBuckets.has(idKey)) jobBuckets.set(idKey, []);
        jobBuckets.get(idKey).push(job);
      }
      if (!jobBuckets.has(nameKey)) jobBuckets.set(nameKey, []);
      jobBuckets.get(nameKey).push(job);
    }

    const activityBuckets = new Map();
    for (const item of recentActivity) {
      const key = item.metadata?.companyId ? String(item.metadata.companyId) : null;
      if (!key) continue;
      if (!activityBuckets.has(key)) activityBuckets.set(key, []);
      activityBuckets.get(key).push(item);
    }

    let items = companies.map((company) => {
      const idKey = String(company._id);
      const nameKey = company.name.toLowerCase();
      const jobs = jobBuckets.get(idKey) || jobBuckets.get(nameKey) || [];
      const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))];
      const latestActivity = activityBuckets.get(idKey)?.[0] || null;

      return {
        ...company,
        openings: jobs.length,
        locations,
        latestJobAt: jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]?.createdAt || null,
        latestActivityAt: latestActivity?.createdAt || null,
      };
    });

    if (location !== 'all') {
      items = items.filter((item) => item.locations.some((entry) => entry?.toLowerCase().includes(String(location).toLowerCase())));
    }

    items = items.filter((item) => item.openings > 0 || item.isHiring);

    if (sort === 'latest') {
      items.sort((a, b) => new Date(b.latestActivityAt || b.latestJobAt || 0) - new Date(a.latestActivityAt || a.latestJobAt || 0));
    } else {
      items.sort((a, b) => b.openings - a.openings || a.name.localeCompare(b.name));
    }

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).lean();
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const jobs = await Job.find({
      $and: [
        { $or: [{ status: 'Live' }, { status: { $exists: false } }] },
        { $or: [{ companyId: company._id }, { companyName: company.name }] },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    const activities = await Activity.find({ 'metadata.companyId': company._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      company,
      openings: jobs.length,
      jobs,
      activities,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCompany = async (req, res) => {
  try {
    const { name, domain, website, logoUrl, industry, size, headquarters, description, isHiring, verified } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    const normalizedDomain = normalizeDomain(domain || website || '');

    const existing = await Company.findOne({ name: new RegExp(`^${name}$`, 'i') });
    if (existing) {
      return res.status(400).json({ message: 'Company already exists' });
    }

    const company = await Company.create({
      name: name.trim(),
      domain: normalizedDomain,
      website: website || '',
      logoUrl: buildLogoUrl(normalizedDomain, logoUrl || ''),
      industry: industry || '',
      size: size || '',
      headquarters: headquarters || '',
      description: description || '',
      isHiring: typeof isHiring === 'boolean' ? isHiring : true,
      verified: typeof verified === 'boolean' ? verified : false,
      lastSyncedAt: new Date(),
    });

    await logActivity({
      type: 'company.created',
      title: `Company profile added: ${company.name}`,
      description: company.industry || 'New company profile created',
      actor: req.user,
      metadata: { companyId: company._id },
    });

    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const payload = { ...req.body };

    if (payload.domain || payload.website) {
      payload.domain = normalizeDomain(payload.domain || payload.website);
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'logoUrl')) {
      payload.logoUrl = buildLogoUrl(payload.domain || company.domain, payload.logoUrl || '');
    }

    payload.lastSyncedAt = new Date();

    const updated = await Company.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    await logActivity({
      type: 'company.updated',
      title: `Company profile updated: ${updated.name}`,
      description: 'Company details were edited',
      actor: req.user,
      metadata: { companyId: updated._id },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    await company.deleteOne();

    await logActivity({
      type: 'company.deleted',
      title: `Company removed: ${company.name}`,
      description: 'Company profile deleted',
      actor: req.user,
      metadata: { companyId: company._id },
    });

    res.json({ message: 'Company deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCompanies,
  getCompanyDiscovery,
  getCompanyProfile,
  createCompany,
  updateCompany,
  deleteCompany,
  normalizeDomain,
  buildLogoUrl,
};
