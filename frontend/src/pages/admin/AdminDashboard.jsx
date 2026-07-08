import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowRight, BarChart3, BriefcaseBusiness, Building2, CheckSquare, RefreshCw, Users } from 'lucide-react';
import api from '../../services/api';
import Skeleton from '../../components/ui/Skeleton';
import StatCard from '../../components/ui/StatCard';
import Badge from '../../components/ui/Badge';
import ActivityFeed from '../../components/ui/ActivityFeed';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';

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
            <StatCard label="Total students" value={analytics.totalStudents} icon={Users} />
            <StatCard label="Live jobs" value={analytics.totalJobs} icon={BriefcaseBusiness} />
            <StatCard label="Applied" value={analytics.applied || 0} icon={CheckSquare} />
            <StatCard label="Interview" value={analytics.interview || 0} icon={BarChart3} />
            <StatCard label="Selected" value={analytics.selected || 0} icon={Building2} />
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
            <DataTable
              columns={[
                { key: 'company', header: 'Company', cell: (row) => (
                  <div>
                    <p className="font-semibold">{row.companyName}</p>
                    <p className="text-xs text-muted-foreground">{row.companyId?.industry || row.companyDomain || 'Profile pending'}</p>
                  </div>
                )},
                { key: 'role', header: 'Role', cell: (row) => row.role },
                { key: 'status', header: 'Status', cell: (row) => <Badge value={row.status || 'Live'} type="job" dot={row.status === 'Live'} /> },
                { key: 'deadline', header: 'Deadline', cell: (row) => new Date(row.deadline).toLocaleDateString('en-IN') },
              ]}
              rows={jobs}
              rowKey={(row) => row._id}
              density="comfortable"
            />
          )}
        </section>

        <ActivityFeed />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { to: '/admin/companies', title: 'Company Profiles', desc: 'Manage verified domains, logos, and hiring metadata.', icon: Building2 },
          { to: '/admin/jobs', title: 'Bulk Job Operations', desc: 'Close, draft, or publish multiple jobs in one action.', icon: BriefcaseBusiness },
          { to: '/admin/applications', title: 'Pipeline with Stage Notes', desc: 'Track every status transition with timeline notes.', icon: BarChart3 },
        ].map((item) => (
          <motion.div key={item.to} whileHover={{ y: -4 }} transition={{ duration: 0.22, ease: 'easeInOut' }}>
            <Link to={item.to} className="surface flex flex-col p-6 hover:shadow-card-hover">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <item.icon size={20} />
              </span>
              <p className="font-display text-lg font-semibold">{item.title}</p>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{item.desc}</p>
              <ArrowRight size={16} className="mt-4 text-muted-foreground" />
            </Link>
          </motion.div>
        ))}
      </section>
    </div>
  );
};

export default AdminDashboard;
