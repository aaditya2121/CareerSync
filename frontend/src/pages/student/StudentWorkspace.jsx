import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BellRing, Bookmark, FileText, Sparkles, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import Skeleton from '../../components/ui/Skeleton';
import Timeline from '../../components/ui/Timeline';
import ActivityFeed from '../../components/ui/ActivityFeed';
import CompanyAvatar from '../../components/ui/CompanyAvatar';
import { useAuth } from '../../context/AuthContext';

const FILTER_KEY = 'careersync_student_filters';
const BOOKMARK_KEY = 'careersync_bookmarks_v2';
const defaultFilters = { query: '', company: 'All', type: 'All', status: 'All' };

const tabConfig = [
  { id: 'overview', label: 'Overview', path: '/dashboard' },
  { id: 'jobs', label: 'Jobs', path: '/jobs' },
  { id: 'applications', label: 'Applications', path: '/applications' },
  { id: 'companies', label: 'Companies', path: '/companies' },
  { id: 'bookmarks', label: 'Bookmarks', path: '/dashboard?tab=bookmarks' },
];

const parseSkills = (description = '') =>
  description
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((token) => token.length > 2)
    .slice(0, 24);

const getDomain = (job = {}) => job.companyId?.domain || job.companyDomain || '';
const getLogo = (job = {}) => job.companyId?.logoUrl || job.companyLogo || '';

const StudentWorkspace = ({ defaultTab = 'overview' }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [filters, setFilters] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FILTER_KEY)) || defaultFilters;
    } catch {
      return defaultFilters;
    }
  });
  const [bookmarkState, setBookmarkState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(BOOKMARK_KEY)) || { collections: ['Saved', 'Priority'], items: [] };
    } catch {
      return { collections: ['Saved', 'Priority'], items: [] };
    }
  });
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [collectionName, setCollectionName] = useState('Saved');
  const [resumeMeta, setResumeMeta] = useState(null);

  useEffect(() => {
    const tab = new URLSearchParams(location.search).get('tab');
    if (tab === 'bookmarks') {
      setActiveTab('bookmarks');
      return;
    }
    setActiveTab(defaultTab);
  }, [defaultTab, location.search]);

  useEffect(() => {
    localStorage.setItem(FILTER_KEY, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarkState));
  }, [bookmarkState]);

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsRes, appsRes, meRes] = await Promise.all([api.get('/jobs'), api.get('/applications'), api.get('/auth/me')]);
        setJobs(jobsRes.data);
        setApplications(appsRes.data);
        if (meRes.data?.resume?.fileName) {
          setResumeMeta({
            name: meRes.data.resume.fileName,
            size: meRes.data.resume.size,
            type: meRes.data.resume.mimeType,
            updatedAt: meRes.data.resume.updatedAt,
          });
        } else {
          setResumeMeta(null);
        }
      } catch {
        toast.error('Unable to load student workspace data');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const applicationsByJob = useMemo(() => {
    const map = new Map();
    for (const app of applications) {
      if (app.jobId?._id) map.set(app.jobId._id, app);
    }
    return map;
  }, [applications]);

  const preferredTokens = useMemo(() => {
    const tokens = [];
    for (const app of applications) {
      tokens.push(...parseSkills(app.jobId?.role || ''));
      tokens.push(...parseSkills(app.jobId?.description || ''));
    }
    for (const item of bookmarkState.items) {
      const job = jobs.find((entry) => entry._id === item.jobId);
      if (job) {
        tokens.push(...parseSkills(job.role));
        tokens.push(...parseSkills(job.description));
      }
    }
    return new Set(tokens);
  }, [applications, bookmarkState.items, jobs]);

  const companies = useMemo(() => ['All', ...new Set(jobs.map((job) => job.companyName))], [jobs]);

  useEffect(() => {
    if (!jobs.length) return;
    const validTypes = ['All', 'Full-time', 'Internship', 'Part-time', 'Contract'];
    const companyIsValid = companies.includes(filters.company);
    const typeIsValid = validTypes.includes(filters.type);

    if (!companyIsValid || !typeIsValid) {
      setFilters((prev) => ({
        ...prev,
        company: companyIsValid ? prev.company : 'All',
        type: typeIsValid ? prev.type : 'All',
      }));
    }
  }, [jobs, companies, filters.company, filters.type]);

  const topCompanies = useMemo(() => {
    const byCompany = new Map();
    for (const job of jobs.filter((entry) => (entry.status || 'Live') === 'Live')) {
      const key = job.companyName;
      if (!byCompany.has(key)) {
        byCompany.set(key, { name: job.companyName, count: 0, logo: getLogo(job), domain: getDomain(job), industry: job.companyId?.industry || '' });
      }
      byCompany.get(key).count += 1;
    }
    return [...byCompany.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  }, [jobs]);

  const computeMatchScore = (job) => {
    const now = new Date();
    const deadline = new Date(job.deadline);
    const daysLeft = Math.max(0, Math.ceil((deadline - now) / (1000 * 60 * 60 * 24)));

    let score = 45;
    if (job.type === 'Internship') score += 8;
    if (daysLeft <= 7) score += 8;

    const tokens = parseSkills(`${job.role} ${job.description} ${job.eligibility || ''}`);
    const overlap = tokens.filter((token) => preferredTokens.has(token)).length;
    score += Math.min(overlap * 4, 35);

    return Math.min(98, Math.max(32, score));
  };

  const filteredJobs = useMemo(
    () =>
      jobs
        .filter((job) => (job.status || 'Live') !== 'Closed')
        .filter((job) => {
          const matchQuery =
            job.companyName.toLowerCase().includes(filters.query.toLowerCase()) ||
            job.role.toLowerCase().includes(filters.query.toLowerCase()) ||
            job.description.toLowerCase().includes(filters.query.toLowerCase());
          const matchCompany = filters.company === 'All' || job.companyName === filters.company;
          const matchType = filters.type === 'All' || job.type === filters.type;
          return matchQuery && matchCompany && matchType;
        })
        .map((job) => ({ ...job, matchScore: computeMatchScore(job) }))
        .sort((a, b) => b.matchScore - a.matchScore),
    [jobs, filters, preferredTokens]
  );

  const filteredApplications = useMemo(() => {
    if (filters.status === 'All') return applications;
    return applications.filter((item) => item.status === filters.status);
  }, [applications, filters.status]);

  const expiringSoonBookmarks = useMemo(() => {
    const now = new Date();
    return bookmarkState.items
      .map((item) => ({ item, job: jobs.find((job) => job._id === item.jobId) }))
      .filter(({ job }) => job)
      .filter(({ job }) => {
        const days = Math.ceil((new Date(job.deadline) - now) / (1000 * 60 * 60 * 24));
        return days >= 0 && days <= 3;
      });
  }, [bookmarkState.items, jobs]);

  const stats = {
    openJobs: jobs.filter((job) => (job.status || 'Live') === 'Live').length,
    applied: applications.length,
    interviews: applications.filter((item) => item.status === 'Interview').length,
    selected: applications.filter((item) => item.status === 'Selected').length,
  };

  const navigateToTab = (tab) => {
    setActiveTab(tab.id);
    if (tab.id === 'bookmarks') {
      navigate('/dashboard?tab=bookmarks');
      return;
    }
    navigate(tab.path);
  };

  const refreshApplications = async () => {
    const updated = await api.get('/applications');
    setApplications(updated.data);
  };

  const applyQuick = async (jobId) => {
    try {
      await api.post('/applications', { jobId, coverLetter: '' });
      await refreshApplications();
      toast.success('Applied successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to apply');
    }
  };

  const applyWithDetails = async () => {
    if (!selectedJob) return;

    try {
      await api.post('/applications', { jobId: selectedJob._id, coverLetter });
      await refreshApplications();
      setSelectedJob(null);
      setCoverLetter('');
      toast.success('Application submitted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to apply');
    }
  };

  const updateBookmark = (job, updates = {}) => {
    const existing = bookmarkState.items.find((item) => item.jobId === job._id);

    if (!existing) {
      setBookmarkState((prev) => ({
        ...prev,
        items: [...prev.items, { jobId: job._id, collection: updates.collection || 'Saved', reminderAt: updates.reminderAt || null }],
      }));
      toast.success('Saved to bookmarks');
      return;
    }

    setBookmarkState((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.jobId === job._id ? { ...item, ...updates } : item)),
    }));
    toast.success('Bookmark updated');
  };

  const removeBookmark = (jobId) => {
    setBookmarkState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.jobId !== jobId),
    }));
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error('Resume should be under 5MB');
      return;
    }

    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const response = await api.put('/auth/resume', {
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        data,
      });

      setResumeMeta({
        name: response.data.resume.fileName,
        size: response.data.resume.size,
        type: response.data.resume.mimeType,
        updatedAt: response.data.resume.updatedAt,
      });
      toast.success('Resume uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to upload resume');
    } finally {
      event.target.value = '';
    }
  };

  const removeResume = async () => {
    try {
      await api.delete('/auth/resume');
      setResumeMeta(null);
      toast.success('Resume removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to remove resume');
    }
  };

  const renderOverview = () => (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Live openings" value={stats.openJobs} />
          <StatCard label="Applications" value={stats.applied} />
          <StatCard label="Interviews" value={stats.interviews} />
          <StatCard label="Selected" value={stats.selected} />
        </div>

        <section className="surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold">Resume Vault</h2>
              <p className="mt-1 text-sm text-muted-foreground">Keep your latest resume ready for faster applications.</p>
            </div>
            <label htmlFor="resume-upload" className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
              <Upload size={16} />
              {resumeMeta ? 'Replace Resume' : 'Upload Resume'}
            </label>
            <input id="resume-upload" type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
          </div>

          {resumeMeta ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-accent/10 p-2 text-accent">
                  <FileText size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold">{resumeMeta.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(resumeMeta.size / 1024).toFixed(0)} KB · Updated {new Date(resumeMeta.updatedAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button onClick={removeResume} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
                <Trash2 size={14} />
                Remove
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-foreground">
              No resume uploaded yet. Add one to speed up quick apply workflows.
            </div>
          )}
        </section>

        <section className="surface p-6">
          <h2 className="font-display text-xl font-semibold">Top Hiring Companies</h2>
          <p className="mt-1 text-sm text-muted-foreground">Real profiles with active roles this week.</p>
          {topCompanies.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No active companies yet.</p>
          ) : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {topCompanies.map((company) => (
                <div key={company.name} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-3">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar companyName={company.name} logoUrl={company.logo} domain={company.domain} />
                    <div>
                      <p className="text-sm font-semibold">{company.name}</p>
                      <p className="text-xs text-muted-foreground">{company.industry || 'Tech'} • {company.count} live role(s)</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setFilters((prev) => ({ ...prev, company: company.name }))}>Filter</Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {expiringSoonBookmarks.length > 0 ? (
          <section className="surface p-6">
            <h2 className="font-display text-xl font-semibold">Expiring Soon</h2>
            <p className="mt-1 text-sm text-muted-foreground">Bookmarked jobs closing within 3 days.</p>
            <div className="mt-4 space-y-2">
              {expiringSoonBookmarks.map(({ item, job }) => (
                <div key={item.jobId} className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar companyName={job.companyName} logoUrl={getLogo(job)} domain={getDomain(job)} />
                    <div>
                      <p className="text-sm font-semibold">{job.role}</p>
                      <p className="text-xs text-muted-foreground">{job.companyName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-rose-500">Deadline {new Date(job.deadline).toLocaleDateString('en-IN')}</p>
                    <p className="text-xs text-muted-foreground">{item.collection}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <ActivityFeed compact />
    </div>
  );

  const renderJobs = () => (
    <div className="space-y-6">
      <section className="surface p-4 md:p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <Input id="job-search" aria-label="Search jobs" placeholder="Search role, company, keyword" value={filters.query} onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))} />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Company</span>
            <select value={filters.company} onChange={(event) => setFilters((prev) => ({ ...prev, company: event.target.value }))} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
              {companies.map((company) => <option key={company} value={company}>{company}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Type</span>
            <select value={filters.type} onChange={(event) => setFilters((prev) => ({ ...prev, type: event.target.value }))} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
              {['All', 'Full-time', 'Internship', 'Part-time', 'Contract'].map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Showing {filteredJobs.length} opening(s)</p>
          <Button size="sm" variant="secondary" onClick={() => setFilters(defaultFilters)}>Reset filters</Button>
        </div>
      </section>

      {filteredJobs.length === 0 ? (
        <EmptyState title="No jobs match these filters" description="Try broadening your query or company filters." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredJobs.map((job) => {
            const application = applicationsByJob.get(job._id);
            const bookmark = bookmarkState.items.find((item) => item.jobId === job._id);

            return (
              <article key={job._id} className="surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar companyName={job.companyName} logoUrl={getLogo(job)} domain={getDomain(job)} size="lg" />
                    <div>
                      <h3 className="font-display text-lg font-semibold">{job.role}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{job.companyName}</p>
                    </div>
                  </div>
                  <button onClick={() => (bookmark ? removeBookmark(job._id) : updateBookmark(job))} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label={bookmark ? 'Remove bookmark' : 'Save bookmark'}>
                    <Bookmark size={16} className={bookmark ? 'text-accent' : ''} />
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Badge value={job.status || 'Live'} type="job" />
                  <span className="rounded-full bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">{job.matchScore}% match</span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{job.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <p>Salary: <span className="font-semibold text-foreground">{job.salary}</span></p>
                  <p>Type: <span className="font-semibold text-foreground">{job.type}</span></p>
                  <p>Deadline: <span className="font-semibold text-foreground">{new Date(job.deadline).toLocaleDateString('en-IN')}</span></p>
                  <p>Location: <span className="font-semibold text-foreground">{job.location || 'Remote'}</span></p>
                </div>

                <div className="mt-5 flex gap-2">
                  {application ? <Button variant="secondary" className="flex-1" onClick={() => setSelectedApplication(application)}>Track Status</Button> : <Button className="flex-1" onClick={() => applyQuick(job._id)}>Quick Apply</Button>}
                  <Button variant="secondary" className="flex-1" onClick={() => setSelectedJob(job)}>Details</Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderApplications = () => (
    <div className="space-y-6">
      <section className="surface p-4 md:p-6">
        <label className="block max-w-xs">
          <span className="mb-2 block text-sm font-semibold">Application stage</span>
          <select value={filters.status} onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value }))} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {['All', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
      </section>

      {filteredApplications.length === 0 ? (
        <EmptyState title="No applications in this stage" description="Change stage filter or apply to new jobs." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredApplications.map((application) => (
            <article key={application._id} className="surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CompanyAvatar companyName={application.jobId?.companyName} logoUrl={getLogo(application.jobId || {})} domain={getDomain(application.jobId || {})} />
                  <div>
                    <h3 className="font-display text-lg font-semibold">{application.jobId?.role}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{application.jobId?.companyName}</p>
                  </div>
                </div>
                <Badge value={application.status} />
              </div>
              <div className="mt-4 text-xs text-muted-foreground">Applied on {new Date(application.appliedDate).toLocaleDateString('en-IN')}</div>
              <Button variant="secondary" className="mt-4 w-full" onClick={() => setSelectedApplication(application)}>View Timeline</Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const renderBookmarks = () => {
    const bookmarkedJobs = bookmarkState.items.map((item) => ({ item, job: jobs.find((job) => job._id === item.jobId) })).filter(({ job }) => job);

    if (bookmarkedJobs.length === 0) {
      return (
        <section className="space-y-4">
          <EmptyState title="No bookmarks yet" description="Save jobs into collections to track them here." action={<Button onClick={() => navigate('/jobs')}>Browse Jobs</Button>} />
          {filteredJobs.length > 0 ? (
            <div className="surface p-5">
              <h3 className="font-display text-lg font-semibold">Try These Roles</h3>
              <p className="mt-1 text-sm text-muted-foreground">Quick save one to start your shortlist.</p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {filteredJobs.slice(0, 3).map((job) => (
                  <button key={job._id} onClick={() => updateBookmark(job)} className="rounded-xl border border-border bg-muted/30 p-3 text-left hover:bg-muted/50">
                    <div className="flex items-center gap-2">
                      <CompanyAvatar companyName={job.companyName} logoUrl={getLogo(job)} domain={getDomain(job)} size="sm" />
                      <p className="text-sm font-semibold">{job.companyName}</p>
                    </div>
                    <p className="mt-2 text-sm">{job.role}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{job.matchScore}% match</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      );
    }

    return (
      <div className="space-y-4">
        {bookmarkedJobs.map(({ item, job }) => (
          <article key={job._id} className="surface p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CompanyAvatar companyName={job.companyName} logoUrl={getLogo(job)} domain={getDomain(job)} size="lg" />
                <div>
                  <h3 className="font-display text-lg font-semibold">{job.role}</h3>
                  <p className="text-sm text-muted-foreground">{job.companyName}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Deadline {new Date(job.deadline).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => removeBookmark(job._id)}>Remove</Button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Collection</span>
                <select value={item.collection} onChange={(event) => updateBookmark(job, { collection: event.target.value })} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
                  {bookmarkState.collections.map((collection) => <option key={collection} value={collection}>{collection}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Reminder</span>
                <input type="date" value={item.reminderAt ? item.reminderAt.split('T')[0] : ''} onChange={(event) => updateBookmark(job, { reminderAt: event.target.value ? new Date(event.target.value).toISOString() : null })} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent" />
              </label>
            </div>
          </article>
        ))}

        <section className="surface p-5">
          <h3 className="font-display text-lg font-semibold">Add collection</h3>
          <div className="mt-3 flex gap-2">
            <Input id="collection-name" value={collectionName} onChange={(event) => setCollectionName(event.target.value)} />
            <Button onClick={() => {
              const name = collectionName.trim();
              if (!name) return;
              if (bookmarkState.collections.includes(name)) return;
              setBookmarkState((prev) => ({ ...prev, collections: [...prev.collections, name] }));
              toast.success('Collection added');
            }}>Add</Button>
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <section className="surface p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent"><Sparkles size={13} />Student Workspace</p>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">Hello {user?.name?.split(' ')[0]}, stay ahead this week.</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Real company profiles, live updates, and stage timelines in one streamlined flow.</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><BellRing size={16} /> {expiringSoonBookmarks.length} expiring bookmark alerts</p>
          </div>
        </div>
      </section>

      <nav className="surface flex flex-wrap gap-2 p-2" aria-label="Student workspace tabs">
        {tabConfig.map((tab) => <Button key={tab.id} variant={activeTab === tab.id ? 'primary' : 'ghost'} size="sm" onClick={() => navigateToTab(tab)}>{tab.label}</Button>)}
      </nav>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} className="h-28" />)}</div>
      ) : activeTab === 'overview' ? renderOverview() : activeTab === 'jobs' ? renderJobs() : activeTab === 'applications' ? renderApplications() : renderBookmarks()}

      <Modal open={Boolean(selectedApplication)} onClose={() => setSelectedApplication(null)} title="Application Timeline">
        {selectedApplication ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <CompanyAvatar companyName={selectedApplication.jobId?.companyName} logoUrl={getLogo(selectedApplication.jobId || {})} domain={getDomain(selectedApplication.jobId || {})} size="lg" />
              <div>
                <p className="font-semibold">{selectedApplication.jobId?.role}</p>
                <p className="text-sm text-muted-foreground">{selectedApplication.jobId?.companyName}</p>
              </div>
            </div>
            <Badge value={selectedApplication.status} />
            <Timeline history={selectedApplication.history || []} />
          </div>
        ) : null}
      </Modal>

      <Modal open={Boolean(selectedJob)} onClose={() => setSelectedJob(null)} title={selectedJob?.role || 'Job Details'}>
        {selectedJob ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CompanyAvatar companyName={selectedJob.companyName} logoUrl={getLogo(selectedJob)} domain={getDomain(selectedJob)} size="lg" />
                <div>
                  <p className="text-sm font-semibold">{selectedJob.companyName}</p>
                  <p className="text-xs text-muted-foreground">{selectedJob.location || 'Remote'} • {selectedJob.type}</p>
                </div>
              </div>
              <span className="rounded-full bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">{computeMatchScore(selectedJob)}% match</span>
            </div>

            <p className="text-sm leading-7 text-muted-foreground">{selectedJob.description}</p>
            {selectedJob.companyId?.description ? <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground">{selectedJob.companyId.description}</p> : null}

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Collection</span>
                <select value={collectionName} onChange={(event) => setCollectionName(event.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
                  {bookmarkState.collections.map((collection) => <option key={collection} value={collection}>{collection}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">Reminder</span>
                <input type="date" value={reminderDate} onChange={(event) => setReminderDate(event.target.value)} className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent" />
              </label>
            </div>

            <textarea value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} placeholder="Optional cover letter" className="min-h-24 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-accent" />

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => updateBookmark(selectedJob, { collection: collectionName, reminderAt: reminderDate ? new Date(reminderDate).toISOString() : null })}>Save Bookmark</Button>
              {applicationsByJob.has(selectedJob._id) ? <Button variant="secondary" onClick={() => setSelectedApplication(applicationsByJob.get(selectedJob._id))}>View Application</Button> : <Button onClick={applyWithDetails}>Apply Now</Button>}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default StudentWorkspace;
