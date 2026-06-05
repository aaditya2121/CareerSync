import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Skeleton from '../../components/ui/Skeleton';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import ActivityFeed from '../../components/ui/ActivityFeed';
import Button from '../../components/ui/Button';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [runningReminders, setRunningReminders] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [analyticsRes, jobsRes] = await Promise.all([api.get('/applications/analytics'), api.get('/jobs')]);
        setAnalytics(analyticsRes.data);
        setJobs(jobsRes.data.slice(0, 8));
      } catch {
        toast.error('Unable to load admin analytics');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const runMarketSync = async () => {
    setSyncing(true);
    try {
      const { data } = await api.post('/ingestion/sync');
      toast.success(`Synced: ${data.companiesCreated + data.companiesUpdated} companies, ${data.jobsCreated + data.jobsUpdated} jobs`);
      const [analyticsRes, jobsRes] = await Promise.all([api.get('/applications/analytics'), api.get('/jobs')]);
      setAnalytics(analyticsRes.data);
      setJobs(jobsRes.data.slice(0, 8));
    } catch {
      toast.error('Market sync failed');
    } finally {
      setSyncing(false);
    }
  };

  const runDeadlineReminders = async () => {
    setRunningReminders(true);
    try {
      const { data } = await api.post('/notifications/reminders-run');
      toast.success(`Reminder run complete: ${data.sent} alerts sent`);
    } catch {
      toast.error('Reminder run failed');
    } finally {
      setRunningReminders(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="surface p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight">Admin Dashboard</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Real company-backed placement pipeline with live activity, staged statuses, and timeline visibility.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={runDeadlineReminders} disabled={runningReminders}>
              {runningReminders ? 'Running reminders...' : 'Run Deadline Alerts'}
            </Button>
            <Button onClick={runMarketSync} disabled={syncing}>
              {syncing ? 'Syncing feed...' : 'Sync Market Feed'}
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading || !analytics ? (
          Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-32" />)
        ) : (
          <>
            <StatCard label="Total students" value={analytics.totalStudents} />
            <StatCard label="Live jobs" value={analytics.totalJobs} />
            <StatCard label="Applied" value={analytics.applied || 0} />
            <StatCard label="Interview" value={analytics.interview || 0} />
            <StatCard label="Selected" value={analytics.selected || 0} />
          </>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div>
              <h2 className="font-display text-xl font-semibold">Recent job postings</h2>
              <p className="mt-1 text-sm text-muted-foreground">Verified company context and lifecycle status.</p>
            </div>
            <Link to="/admin/jobs" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Manage Jobs</Link>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-14" />)}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase tracking-[0.1em] text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job._id} className="border-t border-border">
                      <td className="px-6 py-3">
                        <div>
                          <p>{job.companyName}</p>
                          <p className="text-xs text-muted-foreground">{job.companyId?.industry || job.companyDomain || 'Company profile pending'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-3">{job.role}</td>
                      <td className="px-6 py-3"><Badge value={job.status || 'Live'} type="job" /></td>
                      <td className="px-6 py-3">{new Date(job.deadline).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <ActivityFeed />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link to="/admin/companies" className="surface p-6 hover:bg-muted/40">
          <p className="font-display text-lg font-semibold">Company Profiles</p>
          <p className="mt-2 text-sm text-muted-foreground">Manage verified domains, logos, and hiring metadata.</p>
        </Link>
        <Link to="/admin/jobs" className="surface p-6 hover:bg-muted/40">
          <p className="font-display text-lg font-semibold">Bulk Job Operations</p>
          <p className="mt-2 text-sm text-muted-foreground">Close, draft, or publish multiple jobs in one action.</p>
        </Link>
        <Link to="/admin/applications" className="surface p-6 hover:bg-muted/40">
          <p className="font-display text-lg font-semibold">Pipeline with Stage Notes</p>
          <p className="mt-2 text-sm text-muted-foreground">Track every status transition with timeline notes.</p>
        </Link>
      </section>
    </div>
  );
};

export default AdminDashboard;
