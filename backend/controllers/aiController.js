const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');
const { generateAIResponse } = require('../services/aiService');

const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 8;
const rateMap = new Map();

const normalizeToken = (value = '') => value.toLowerCase().replace(/[^a-z0-9+#.]/g, '');

const tokenize = (text = '') =>
  String(text)
    .split(/[^a-zA-Z0-9+#.]+/)
    .map(normalizeToken)
    .filter((token) => token.length >= 2);

const extractResumeText = (resumeData = '') => {
  if (!resumeData || !resumeData.includes(',')) return '';
  const [, encoded = ''] = resumeData.split(',', 2);
  try {
    return Buffer.from(encoded, 'base64').toString('utf8').slice(0, 6000);
  } catch {
    return '';
  }
};

const isStatusIntent = (question = '') => {
  const q = question.toLowerCase();
  return (
    q.includes('status') ||
    q.includes('applied') ||
    q.includes('application') ||
    q.includes('interview') ||
    q.includes('shortlist') ||
    q.includes('selected') ||
    q.includes('rejected') ||
    q.includes('update on')
  );
};

const enforceRateLimit = (userId) => {
  const now = Date.now();
  const recent = (rateMap.get(userId) || []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) return false;
  recent.push(now);
  rateMap.set(userId, recent);
  return true;
};

const computeMatchScore = ({ job, skillSet, alreadyApplied }) => {
  const jobSkills = Array.isArray(job.skills) ? job.skills.map(normalizeToken).filter(Boolean) : [];
  const matchedSkills = jobSkills.filter((skill) => skillSet.has(skill));
  const missingSkills = jobSkills.filter((skill) => !skillSet.has(skill));

  const now = Date.now();
  const deadlineMs = new Date(job.deadline).getTime();
  const daysLeft = Math.max(0, Math.ceil((deadlineMs - now) / (1000 * 60 * 60 * 24)));

  let score = 38;
  score += matchedSkills.length * 13;
  score -= missingSkills.length * 2;
  score += daysLeft <= 10 ? 7 : 3;
  score += job.type === 'Internship' ? 2 : 0;
  score -= alreadyApplied ? 22 : 0;

  return {
    matchScore: Math.max(20, Math.min(98, score)),
    matchedSkills,
    missingSkills,
    daysLeft,
  };
};

const buildFallbackSummary = (matches) => {
  if (!matches.length) {
    return 'I could not find strong live matches right now. Improve 1-2 core skills and check again.';
  }
  const top = matches.slice(0, 3).map((job) => `${job.title} at ${job.company} (${job.matchScore}%)`).join(', ');
  return `Top opportunities right now: ${top}. Focus on closing missing skills shown per job.`;
};

const buildStatusFallbackSummary = (statusItems) => {
  if (!statusItems.length) {
    return 'You have not applied to any jobs yet. Start with the live roles in your Jobs tab.';
  }
  const brief = statusItems.slice(0, 3).map((item) => `${item.role} at ${item.company}: ${item.status}`).join(', ');
  return `Here are your latest application statuses: ${brief}.`;
};

const getRecommendations = async (req, res) => {
  const userId = String(req.user._id);
  const question = (req.body?.question || 'What jobs can I apply for?').slice(0, 300);

  if (!enforceRateLimit(userId)) {
    return res.status(429).json({ message: 'Too many AI requests. Please try again in a minute.' });
  }

  try {
    const [student, applications] = await Promise.all([
      User.findById(req.user._id).select('name email resume role').lean(),
      Application.find({ studentId: req.user._id })
        .populate('jobId', 'role description skills companyName deadline type location salary')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    if (!student || student.role !== 'student') {
      return res.status(403).json({ message: 'AI coach is available for students only.' });
    }

    if (isStatusIntent(question)) {
      const statusItems = applications
        .filter((app) => app.jobId)
        .map((app) => {
          const latestHistory = Array.isArray(app.history) && app.history.length ? app.history[app.history.length - 1] : null;
          return {
            applicationId: app._id,
            role: app.jobId.role,
            company: app.jobId.companyName,
            status: app.status,
            appliedDate: app.appliedDate,
            latestNote: latestHistory?.note || '',
            latestUpdateAt: latestHistory?.changedAt || app.updatedAt || app.appliedDate,
          };
        });

      const promptPayload = statusItems.map((item) => ({
        role: item.role,
        company: item.company,
        status: item.status,
        appliedDate: new Date(item.appliedDate).toLocaleDateString('en-IN'),
        latestNote: item.latestNote,
        latestUpdateAt: new Date(item.latestUpdateAt).toLocaleString('en-IN'),
      }));

      const prompt = `You are a career assistant.\n\nUser question: ${question}\n\nExplain these live application statuses clearly and concisely:\n${JSON.stringify(promptPayload, null, 2)}\n\nRules:\n- Be concise\n- Mention current stage per application\n- Suggest the next step for each stage\n- Do NOT invent applications\n- If the user asks a general career, tech, or placement question, feel free to answer it generally.`; 

      let aiSummary = '';
      let usedAI = false;
      let fallbackReason = '';

      try {
        aiSummary = await generateAIResponse(prompt);
        usedAI = true;
        console.info(`[AI] Gemini status success for user ${student.email}; applications=${statusItems.length}`);
      } catch (aiError) {
        aiSummary = buildStatusFallbackSummary(statusItems);
        fallbackReason = aiError.message;
        console.warn(`[AI] Gemini status fallback for user ${student.email}: ${aiError.message}`);
      }

      return res.json({
        mode: 'application_status',
        question,
        statusItems,
        aiSummary,
        usedAI,
        fallbackReason,
      });
    }

    const jobs = await Job.find({ $or: [{ status: 'Live' }, { status: { $exists: false } }] })
      .select('role companyName description skills deadline type location salary status')
      .lean();

    const profileTokens = new Set();
    for (const app of applications) {
      const job = app.jobId;
      if (!job) continue;
      (job.skills || []).forEach((skill) => profileTokens.add(normalizeToken(skill)));
      tokenize(`${job.role || ''} ${job.description || ''}`).forEach((token) => profileTokens.add(token));
    }

    if (student.resume?.data) {
      tokenize(extractResumeText(student.resume.data)).forEach((token) => profileTokens.add(token));
    }

    const appliedJobIds = new Set(applications.map((app) => String(app.jobId?._id || app.jobId)).filter(Boolean));

    const matches = jobs
      .map((job) => {
        const score = computeMatchScore({
          job,
          skillSet: profileTokens,
          alreadyApplied: appliedJobIds.has(String(job._id)),
        });

        return {
          jobId: job._id,
          title: job.role,
          company: job.companyName,
          type: job.type,
          location: job.location,
          salary: job.salary,
          deadline: job.deadline,
          matchScore: score.matchScore,
          matchedSkills: score.matchedSkills,
          missingSkills: score.missingSkills,
          alreadyApplied: appliedJobIds.has(String(job._id)),
          daysLeft: score.daysLeft,
        };
      })
      .filter((job) => !job.alreadyApplied)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 8);

    const promptPayload = matches.map((job) => ({
      title: job.title,
      company: job.company,
      matchScore: job.matchScore,
      matchedSkills: job.matchedSkills,
      missingSkills: job.missingSkills,
      location: job.location,
      type: job.type,
      deadline: new Date(job.deadline).toLocaleDateString('en-IN'),
    }));

    const prompt = `You are a career assistant.\n\nUser question: ${question}\n\nIf the user is asking for job recommendations, explain the following job matches to them in a clear, concise, and helpful way.\n\nJob Matches:\n${JSON.stringify(promptPayload, null, 2)}\n\nRules:\n- Be concise\n- Be helpful\n- Suggest improvements\n- Do NOT hallucinate specific job openings not listed above\n- IMPORTANT: If the user asks a general question (e.g. tech, interview prep, resume advice, or general knowledge), ignore the job matches and provide a helpful general answer.`;

    let aiSummary = '';
    let usedAI = false;
    let fallbackReason = '';

    try {
      aiSummary = await generateAIResponse(prompt);
      usedAI = true;
      console.info(`[AI] Gemini recommendation success for user ${student.email}; matches=${matches.length}`);
    } catch (aiError) {
      aiSummary = buildFallbackSummary(matches);
      fallbackReason = aiError.message;
      console.warn(`[AI] Gemini recommendation fallback for user ${student.email}: ${aiError.message}`);
    }

    res.json({
      mode: 'recommendations',
      question,
      matches,
      aiSummary,
      usedAI,
      fallbackReason,
    });
  } catch (error) {
    console.error('[AI] recommendation error:', error.message);
    res.status(500).json({ message: 'Unable to generate recommendations right now.' });
  }
};

module.exports = { getRecommendations };
