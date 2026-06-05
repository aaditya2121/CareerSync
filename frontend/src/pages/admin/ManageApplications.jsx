import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { APPLICATION_STATUSES } from '../../constants/statuses';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Timeline from '../../components/ui/Timeline';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';

const SEGMENTS_KEY = 'careersync_admin_segments';

const defaultSegments = [
  { id: 'all', label: 'All', filter: 'all' },
  { id: 'interview', label: 'Interview Stage', filter: 'Interview' },
  { id: 'internship', label: 'Internship Roles', filter: 'internship' },
  { id: 'stale', label: 'Applied > 7 days', filter: 'stale' },
  { id: 'top', label: 'Top Applicants', filter: 'top' },
];

const ManageApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [density, setDensity] = useState('comfortable');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('Shortlisted');
  const [bulkNote, setBulkNote] = useState('');
  const [activeSegment, setActiveSegment] = useState('all');
  const [segments, setSegments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SEGMENTS_KEY)) || defaultSegments;
    } catch {
      return defaultSegments;
    }
  });
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    localStorage.setItem(SEGMENTS_KEY, JSON.stringify(segments));
  }, [segments]);

  const refreshApplications = async () => {
    const { data } = await api.get('/applications');
    setApplications(data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        await refreshApplications();
      } catch {
        toast.error('Unable to load applications');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let rows = applications.filter((app) => {
      const searchMatch =
        app.studentId?.name?.toLowerCase().includes(q) ||
        app.studentId?.email?.toLowerCase().includes(q) ||
        app.jobId?.companyName?.toLowerCase().includes(q) ||
        app.jobId?.role?.toLowerCase().includes(q);
      const statusMatch = status === 'All' || app.status === status;
      return searchMatch && statusMatch;
    });

    if (activeSegment === 'interview') rows = rows.filter((row) => row.status === 'Interview');
    if (activeSegment === 'internship') rows = rows.filter((row) => row.jobId?.type === 'Internship');
    if (activeSegment === 'stale') rows = rows.filter((row) => Date.now() - new Date(row.appliedDate).getTime() > 7 * 86400000);
    if (activeSegment === 'top') rows = rows.filter((row) => ['Shortlisted', 'Interview', 'Selected'].includes(row.status));

    return rows;
  }, [applications, search, status, activeSegment]);

  const updateStatus = async (id, nextStatus) => {
    try {
      await api.put(`/applications/${id}`, { status: nextStatus, note: `Stage moved to ${nextStatus}` });
      await refreshApplications();
      toast.success(`Status moved to ${nextStatus}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update status');
    }
  };

  const addNote = async () => {
    if (!selectedApplication || !noteInput.trim()) return;

    try {
      await api.post(`/applications/${selectedApplication._id}/notes`, { note: noteInput.trim() });
      await refreshApplications();
      const updated = await api.get('/applications');
      const next = updated.data.find((item) => item._id === selectedApplication._id) || null;
      setSelectedApplication(next);
      setNoteInput('');
      toast.success('Stage note added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to add note');
    }
  };

  const applyBulkStatus = async () => {
    if (selectedIds.length === 0) return;

    try {
      await api.put('/applications/bulk-status', { ids: selectedIds, status: bulkStatus, note: bulkNote || undefined });
      await refreshApplications();
      toast.success(`Updated ${selectedIds.length} applications`);
      setSelectedIds([]);
      setBulkNote('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to bulk update');
    }
  };

  const columns = [
    {
      key: 'student',
      header: 'Student',
      sortKey: 'studentId',
      cell: (row) => (
        <div>
          <p className="font-semibold">{row.studentId?.name}</p>
          <p className="text-xs text-muted-foreground">{row.studentId?.email}</p>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      sortKey: 'companyName',
      cell: (row) => <span>{row.jobId?.companyName}</span>,
    },
    { key: 'role', header: 'Role', sortKey: 'role', cell: (row) => row.jobId?.role },
    { key: 'appliedDate', header: 'Applied', sortKey: 'appliedDate', cell: (row) => new Date(row.appliedDate).toLocaleDateString('en-IN') },
    {
      key: 'status',
      header: 'Status',
      sortKey: 'status',
      cell: (row) => (
        <select value={row.status} onChange={(event) => updateStatus(row._id, event.target.value)} className="h-9 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:border-accent">
          {APPLICATION_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      ),
    },
    {
      key: 'timeline',
      header: 'Timeline',
      cell: (row) => <Button variant="secondary" size="sm" onClick={() => setSelectedApplication(row)}>View</Button>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Applications</h1>
          <p className="mt-2 text-sm text-muted-foreground">Real pipeline transitions with stage notes and timeline history.</p>
        </div>
        <Button variant="secondary" onClick={() => setDensity((prev) => (prev === 'comfortable' ? 'compact' : 'comfortable'))}>Density: {density}</Button>
      </div>

      <section className="surface p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <Input id="application-search" placeholder="Search by student, company, role" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
            {['All', ...APPLICATION_STATUSES].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
          <div className="flex gap-2">
            <select value={bulkStatus} onChange={(event) => setBulkStatus(event.target.value)} className="h-11 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-accent">
              {APPLICATION_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <Button variant="secondary" onClick={applyBulkStatus} disabled={selectedIds.length === 0}>Update {selectedIds.length || ''}</Button>
          </div>
        </div>
        <Input id="bulk-note" className="mt-3" placeholder="Optional note for bulk status update" value={bulkNote} onChange={(event) => setBulkNote(event.target.value)} />
      </section>

      <section className="flex flex-wrap gap-2">
        {segments.map((segment) => <Button key={segment.id} size="sm" variant={activeSegment === segment.id ? 'primary' : 'secondary'} onClick={() => setActiveSegment(segment.id)}>{segment.label}</Button>)}
      </section>

      <section className="surface overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-6">{Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-12" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="p-6"><EmptyState title="No applications found" description="Adjust filters or switch to another saved segment." /></div>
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

      <Modal open={Boolean(selectedApplication)} onClose={() => setSelectedApplication(null)} title="Application Timeline">
        {selectedApplication ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-3">
              <div>
                <p className="font-semibold">{selectedApplication.jobId?.role}</p>
                <p className="text-sm text-muted-foreground">{selectedApplication.studentId?.name} • {selectedApplication.jobId?.companyName}</p>
              </div>
              <div className="mt-2"><Badge value={selectedApplication.status} /></div>
            </div>
            <Timeline history={selectedApplication.history || []} />

            <div className="space-y-2">
              <Input id="stage-note" placeholder="Add stage note (e.g., Interview panel requested portfolio)" value={noteInput} onChange={(event) => setNoteInput(event.target.value)} />
              <Button variant="secondary" onClick={addNote}>Add Note</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ManageApplications;
