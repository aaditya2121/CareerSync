import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { JOB_STATUSES } from '../../constants/statuses';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';

const emptyForm = {
  companyId: '',
  companyName: '',
  companyWebsite: '',
  companyDomain: '',
  companyLogo: '',
  role: '',
  salary: '',
  description: '',
  deadline: '',
  location: '',
  type: 'Full-time',
  status: 'Live',
  skills: '',
  eligibility: '',
};

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [density, setDensity] = useState('comfortable');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('Live');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [jobsRes, companiesRes] = await Promise.all([api.get('/jobs'), api.get('/companies')]);
      setJobs(jobsRes.data);
      setCompanies(companiesRes.data);
    } catch {
      toast.error('Unable to load job data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return jobs.filter((job) => job.companyName.toLowerCase().includes(q) || job.role.toLowerCase().includes(q));
  }, [jobs, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (job) => {
    setEditing(job);
    setForm({
      companyId: job.companyId?._id || '',
      companyName: job.companyName || '',
      companyWebsite: job.companyWebsite || '',
      companyDomain: job.companyDomain || '',
      companyLogo: job.companyLogo || '',
      role: job.role,
      salary: job.salary,
      description: job.description,
      deadline: job.deadline?.split('T')[0] || '',
      location: job.location || '',
      type: job.type || 'Full-time',
      status: job.status || 'Live',
      skills: (job.skills || []).join(', '),
      eligibility: job.eligibility || '',
    });
    setOpen(true);
  };

  const applyCompanySelection = (companyId) => {
    const company = companies.find((entry) => entry._id === companyId);
    if (!company) {
      setForm((prev) => ({ ...prev, companyId: '', companyName: '', companyWebsite: '', companyDomain: '', companyLogo: '' }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      companyId,
      companyName: company.name,
      companyWebsite: company.website || '',
      companyDomain: company.domain || '',
      companyLogo: company.logoUrl || '',
    }));
  };

  const saveJob = async (event) => {
    event.preventDefault();
    if (!form.companyName || !form.role || !form.salary || !form.description || !form.deadline) {
      toast.error('Please fill all required fields');
      return;
    }

    const payload = {
      ...form,
      skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
    };

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/jobs/${editing._id}`, payload);
        toast.success('Job updated');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job created');
      }
      setOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save job');
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs((prev) => prev.filter((job) => job._id !== id));
      setSelectedIds((prev) => prev.filter((jobId) => jobId !== id));
      toast.success('Job deleted');
    } catch {
      toast.error('Unable to delete job');
    }
  };

  const applyBulkStatus = async () => {
    if (selectedIds.length === 0) return;

    try {
      await api.put('/jobs/bulk-status', { ids: selectedIds, status: bulkStatus });
      toast.success(`Updated ${selectedIds.length} jobs`);
      setSelectedIds([]);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to apply bulk status');
    }
  };

  const columns = [
    {
      key: 'companyName',
      header: 'Company',
      sortKey: 'companyName',
      cell: (row) => (
        <div>
          <p className="font-semibold">{row.companyName}</p>
          <p className="text-xs text-muted-foreground">{row.companyId?.industry || row.companyDomain || row.location || 'Unknown'}</p>
        </div>
      ),
    },
    { key: 'role', header: 'Role', sortKey: 'role' },
    { key: 'salary', header: 'Salary', sortKey: 'salary' },
    { key: 'type', header: 'Type', sortKey: 'type' },
    { key: 'status', header: 'Status', sortKey: 'status', cell: (row) => <Badge value={row.status || 'Live'} type="job" /> },
    { key: 'deadline', header: 'Deadline', sortKey: 'deadline', cell: (row) => new Date(row.deadline).toLocaleDateString('en-IN') },
    {
      key: 'actions',
      header: 'Actions',
      cell: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>Edit</Button>
          <Button size="sm" variant="ghost" className="text-rose-500 hover:text-rose-600" onClick={() => deleteJob(row._id)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Manage Jobs</h1>
          <p className="mt-2 text-sm text-muted-foreground">Link jobs to real company profiles and control lifecycle status in bulk.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setDensity((prev) => (prev === 'comfortable' ? 'compact' : 'comfortable'))}>Density: {density}</Button>
          <Button onClick={openCreate}>New Job</Button>
        </div>
      </div>

      <section className="surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <Input id="job-search" placeholder="Search by company or role" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {JOB_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <Button variant="secondary" onClick={applyBulkStatus} disabled={selectedIds.length === 0}>Update {selectedIds.length || ''} Selected</Button>
        </div>
      </section>

      <section className="surface overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">{Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-12" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-6"><EmptyState title="No jobs found" description="Try another search term or create a new posting." /></div>
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(row) => row._id}
            density={density}
            selection={{
              selectedIds,
              allSelected: filtered.length > 0 && selectedIds.length === filtered.length,
              onToggleAll: () => setSelectedIds((prev) => (prev.length === filtered.length ? [] : filtered.map((row) => row._id))),
              onToggle: (id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id])),
            }}
          />
        )}
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Job' : 'Create Job'}>
        <form onSubmit={saveJob} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Company Profile</span>
            <select value={form.companyId} onChange={(event) => applyCompanySelection(event.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
              <option value="">Select company profile</option>
              {companies.map((company) => <option key={company._id} value={company._id}>{company.name}</option>)}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="companyName" label="Company Name" value={form.companyName} onChange={(event) => setForm((prev) => ({ ...prev, companyName: event.target.value }))} />
            <Input id="role" label="Role" value={form.role} onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))} />
            <Input id="salary" label="Salary" value={form.salary} onChange={(event) => setForm((prev) => ({ ...prev, salary: event.target.value }))} />
            <Input id="deadline" label="Deadline" type="date" value={form.deadline} onChange={(event) => setForm((prev) => ({ ...prev, deadline: event.target.value }))} />
            <Input id="location" label="Location" value={form.location} onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))} />
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">Type</span>
              <select value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
                {['Full-time', 'Internship', 'Part-time', 'Contract'].map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-semibold">Lifecycle Status</span>
              <select value={form.status} onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
                {JOB_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
            <Input id="skills" label="Skills (comma separated)" className="sm:col-span-2" value={form.skills} onChange={(event) => setForm((prev) => ({ ...prev, skills: event.target.value }))} />
            <Input id="eligibility" label="Eligibility" className="sm:col-span-2" value={form.eligibility} onChange={(event) => setForm((prev) => ({ ...prev, eligibility: event.target.value }))} />
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Description</span>
            <textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} className="min-h-28 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-accent" />
          </label>

          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Job' : 'Create Job'}</Button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageJobs;
