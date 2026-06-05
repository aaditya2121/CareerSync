import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';
import CompanyAvatar from '../../components/ui/CompanyAvatar';
import Timeline from '../../components/ui/Timeline';

const FOLLOW_KEY = 'careersync_followed_companies';

const sortOptions = [
  { value: 'openings', label: 'Most Openings' },
  { value: 'latest', label: 'Latest Activity' },
];

const CompaniesDiscovery = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', industry: 'all', location: 'all', verified: 'all', hiring: 'all', sort: 'openings' });
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [companyProfile, setCompanyProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [coverLetters, setCoverLetters] = useState({});
  const [followed, setFollowed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FOLLOW_KEY)) || [];
    } catch {
      return [];
    }
  });

  const loadCompanies = async () => {
    try {
      const params = new URLSearchParams(filters).toString();
      const { data } = await api.get(`/companies/discovery?${params}`);
      setCompanies(data);
    } catch {
      toast.error('Unable to load companies');
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      const { data } = await api.get('/applications');
      setApplications(data);
    } catch {
      // noop
    }
  };

  useEffect(() => {
    loadCompanies();
  }, [filters]);

  useEffect(() => {
    loadApplications();
  }, []);

  useEffect(() => {
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(followed));
  }, [followed]);

  const industries = useMemo(() => ['all', ...new Set(companies.map((company) => company.industry).filter(Boolean))], [companies]);

  const locations = useMemo(() => {
    const set = new Set();
    for (const company of companies) {
      for (const location of company.locations || []) {
        if (location) set.add(location);
      }
    }
    return ['all', ...set];
  }, [companies]);

  const applicationByJob = useMemo(() => {
    const map = new Map();
    for (const app of applications) {
      if (app.jobId?._id) map.set(app.jobId._id, app);
    }
    return map;
  }, [applications]);

  const openCompany = async (company) => {
    setSelectedCompany(company);
    setProfileLoading(true);
    try {
      const { data } = await api.get(`/companies/${company._id}/profile`);
      setCompanyProfile(data);
    } catch {
      toast.error('Unable to load company profile');
      setCompanyProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const applyForJob = async (jobId) => {
    try {
      await api.post('/applications', { jobId, coverLetter: coverLetters[jobId] || '' });
      await loadApplications();
      toast.success('Applied successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to apply');
    }
  };

  const toggleFollow = (companyId) => {
    setFollowed((prev) => (prev.includes(companyId) ? prev.filter((id) => id !== companyId) : [...prev, companyId]));
  };

  return (
    <div className="space-y-6">
      <section className="surface p-6 md:p-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Companies</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Discover active hiring companies, explore open roles, and apply directly without leaving this page.</p>
      </section>

      <section className="surface p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          <Input id="companies-search" placeholder="Search company or industry" value={filters.q} onChange={(event) => setFilters((prev) => ({ ...prev, q: event.target.value }))} />

          <select value={filters.industry} onChange={(event) => setFilters((prev) => ({ ...prev, industry: event.target.value }))} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {industries.map((item) => <option key={item} value={item}>{item === 'all' ? 'All industries' : item}</option>)}
          </select>

          <select value={filters.location} onChange={(event) => setFilters((prev) => ({ ...prev, location: event.target.value }))} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {locations.map((item) => <option key={item} value={item}>{item === 'all' ? 'All locations' : item}</option>)}
          </select>

          <select value={filters.verified} onChange={(event) => setFilters((prev) => ({ ...prev, verified: event.target.value }))} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            <option value="all">Verified + unverified</option>
            <option value="true">Verified only</option>
            <option value="false">Unverified only</option>
          </select>

          <select value={filters.hiring} onChange={(event) => setFilters((prev) => ({ ...prev, hiring: event.target.value }))} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            <option value="all">Hiring + paused</option>
            <option value="true">Hiring now</option>
            <option value="false">Not hiring</option>
          </select>

          <select value={filters.sort} onChange={(event) => setFilters((prev) => ({ ...prev, sort: event.target.value }))} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      </section>

      <section>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-48" />)}
          </div>
        ) : companies.length === 0 ? (
          <EmptyState title="No companies found" description="Try adjusting filters or check back soon for new hiring companies." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {companies.map((company) => (
              <article key={company._id} className="surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar companyName={company.name} logoUrl={company.logoUrl} domain={company.domain} size="lg" />
                    <div>
                      <h3 className="font-display text-lg font-semibold">{company.name}</h3>
                      <p className="text-xs text-muted-foreground">{company.industry || 'Industry not listed'}</p>
                    </div>
                  </div>
                  <Button size="sm" variant={followed.includes(company._id) ? 'primary' : 'secondary'} onClick={() => toggleFollow(company._id)}>
                    {followed.includes(company._id) ? 'Following' : 'Follow'}
                  </Button>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Badge value={company.verified ? 'Verified' : 'Unverified'} type="job" />
                  <span className="rounded-full bg-accent/10 px-2 py-1 text-xs font-semibold text-accent">{company.openings} open role(s)</span>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">{company.headquarters || 'HQ not listed'} • {company.size || 'Team size unknown'}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{company.description || 'Company profile available. Explore roles to learn more.'}</p>

                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" onClick={() => openCompany(company)}>View Company</Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal open={Boolean(selectedCompany)} onClose={() => { setSelectedCompany(null); setCompanyProfile(null); }} title={selectedCompany?.name || 'Company Profile'}>
        {profileLoading ? (
          <div className="space-y-3">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-20" />)}</div>
        ) : companyProfile ? (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <CompanyAvatar companyName={companyProfile.company.name} logoUrl={companyProfile.company.logoUrl} domain={companyProfile.company.domain} size="lg" />
              <div>
                <p className="font-semibold">{companyProfile.company.name}</p>
                <p className="text-xs text-muted-foreground">{companyProfile.company.industry || 'Industry not listed'} • {companyProfile.company.headquarters || 'HQ unknown'}</p>
                <p className="mt-1 text-xs text-muted-foreground">{companyProfile.company.website || companyProfile.company.domain || 'Website unavailable'}</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">{companyProfile.company.description || 'No detailed company description yet.'}</p>

            <section className="space-y-3">
              <h3 className="font-display text-lg font-semibold">Open Roles ({companyProfile.openings})</h3>
              {companyProfile.jobs.length === 0 ? (
                <p className="text-sm text-muted-foreground">No active roles right now.</p>
              ) : (
                <div className="space-y-3">
                  {companyProfile.jobs.map((job) => {
                    const alreadyApplied = applicationByJob.has(job._id);
                    return (
                      <article key={job._id} className="rounded-xl border border-border bg-muted/30 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold">{job.role}</p>
                            <p className="text-xs text-muted-foreground">{job.type} • {job.location || 'Remote'} • {job.salary}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Deadline {new Date(job.deadline).toLocaleDateString('en-IN')}</p>
                          </div>
                          {alreadyApplied ? <Badge value="Applied" /> : <Badge value="Live" type="job" />}
                        </div>

                        {!alreadyApplied ? (
                          <>
                            <textarea
                              value={coverLetters[job._id] || ''}
                              onChange={(event) => setCoverLetters((prev) => ({ ...prev, [job._id]: event.target.value }))}
                              placeholder="Optional cover letter"
                              className="mt-3 min-h-20 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-accent"
                            />
                            <Button className="mt-2 w-full" onClick={() => applyForJob(job._id)}>Apply Now</Button>
                          </>
                        ) : (
                          <Button variant="secondary" className="mt-3 w-full" disabled>Already Applied</Button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {companyProfile.activities?.length > 0 ? (
              <section className="space-y-3">
                <h3 className="font-display text-lg font-semibold">Recent Company Activity</h3>
                <Timeline history={companyProfile.activities.map((item) => ({
                  status: item.title,
                  changedAt: item.createdAt,
                  note: item.description,
                  changedBy: item.actorName ? { name: item.actorName } : null,
                }))} />
              </section>
            ) : null}
          </div>
        ) : (
          <EmptyState title="Company unavailable" description="Could not load this company profile right now." />
        )}
      </Modal>
    </div>
  );
};

export default CompaniesDiscovery;
