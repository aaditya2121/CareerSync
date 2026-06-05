import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import JobCard from './JobCard';
import Modal from './ui/Modal';
import EmptyState from './ui/EmptyState';

const StudentJobsBoard = ({ jobs, appliedJobIds, onApplied }) => {
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState('All');
  const [role, setRole] = useState('All');
  const [eligibility, setEligibility] = useState('All');
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('careersync_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [saving, setSaving] = useState(false);

  const companies = useMemo(() => ['All', ...new Set(jobs.map((item) => item.companyName))], [jobs]);
  const roles = useMemo(() => ['All', ...new Set(jobs.map((item) => item.role))], [jobs]);

  const filtered = useMemo(
    () =>
      jobs.filter((item) => {
        const matchesQuery =
          item.companyName.toLowerCase().includes(query.toLowerCase()) ||
          item.role.toLowerCase().includes(query.toLowerCase()) ||
          item.location?.toLowerCase().includes(query.toLowerCase());
        const matchesCompany = company === 'All' || item.companyName === company;
        const matchesRole = role === 'All' || item.role === role;
        const matchesEligibility =
          eligibility === 'All' ||
          item.type === eligibility ||
          item.description?.toLowerCase().includes(eligibility.toLowerCase());

        return matchesQuery && matchesCompany && matchesRole && matchesEligibility;
      }),
    [jobs, query, company, role, eligibility]
  );

  const toggleBookmark = (jobId) => {
    const updated = bookmarks.includes(jobId)
      ? bookmarks.filter((id) => id !== jobId)
      : [...bookmarks, jobId];

    setBookmarks(updated);
    localStorage.setItem('careersync_bookmarks', JSON.stringify(updated));
  };

  const submitApplication = async () => {
    if (!selectedJob) return;

    try {
      setSaving(true);
      await onApplied(selectedJob._id, coverLetter);
      setCoverLetter('');
      setSelectedJob(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to submit application');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface p-4 sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search company, role, location"
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent"
          />

          <select value={company} onChange={(event) => setCompany(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {companies.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select value={role} onChange={(event) => setRole(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {roles.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select value={eligibility} onChange={(event) => setEligibility(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {['All', 'Full-time', 'Internship', 'Part-time', 'Contract'].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching jobs" description="Try adjusting your filters to find relevant opportunities." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              applied={appliedJobIds.includes(job._id)}
              bookmarked={bookmarks.includes(job._id)}
              onBookmarkToggle={toggleBookmark}
              onOpenDetails={setSelectedJob}
            />
          ))}
        </div>
      )}

      <Modal open={Boolean(selectedJob)} onClose={() => setSelectedJob(null)} title={selectedJob?.role || 'Job details'}>
        {selectedJob ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">{selectedJob.companyName}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedJob.location || 'Remote'} • {selectedJob.type || 'Full-time'} • {selectedJob.salary}
              </p>
            </div>

            <p className="text-sm leading-7 text-muted-foreground">{selectedJob.description}</p>

            {appliedJobIds.includes(selectedJob._id) ? (
              <div className="rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-600 dark:text-emerald-300">You already applied to this role.</div>
            ) : (
              <>
                <textarea
                  value={coverLetter}
                  onChange={(event) => setCoverLetter(event.target.value)}
                  className="min-h-24 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-accent"
                  placeholder="Optional cover letter"
                />

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  disabled={saving}
                  onClick={submitApplication}
                  className="h-11 w-full rounded-xl bg-accent text-sm font-semibold text-accent-foreground disabled:opacity-60"
                >
                  {saving ? 'Submitting...' : 'Apply'}
                </motion.button>
              </>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default StudentJobsBoard;
