import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';

const emptyCompany = {
  name: '',
  domain: '',
  website: '',
  logoUrl: '',
  industry: '',
  size: '',
  headquarters: '',
  description: '',
  verified: false,
  isHiring: true,
};

const ManageCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyCompany);
  const [saving, setSaving] = useState(false);

  const fetchCompanies = async () => {
    try {
      const { data } = await api.get('/companies');
      setCompanies(data);
    } catch {
      toast.error('Unable to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return companies.filter((company) => company.name.toLowerCase().includes(q) || company.industry?.toLowerCase().includes(q));
  }, [companies, query]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCompany);
    setOpen(true);
  };

  const openEdit = (company) => {
    setEditing(company);
    setForm({
      name: company.name || '',
      domain: company.domain || '',
      website: company.website || '',
      logoUrl: company.logoUrl || '',
      industry: company.industry || '',
      size: company.size || '',
      headquarters: company.headquarters || '',
      description: company.description || '',
      verified: Boolean(company.verified),
      isHiring: company.isHiring !== false,
    });
    setOpen(true);
  };

  const saveCompany = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error('Company name is required');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/companies/${editing._id}`, form);
        toast.success('Company updated');
      } else {
        await api.post('/companies', form);
        toast.success('Company added');
      }
      setOpen(false);
      fetchCompanies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save company');
    } finally {
      setSaving(false);
    }
  };

  const deleteCompany = async (id) => {
    if (!window.confirm('Delete this company profile?')) return;

    try {
      await api.delete(`/companies/${id}`);
      setCompanies((prev) => prev.filter((item) => item._id !== id));
      toast.success('Company deleted');
    } catch {
      toast.error('Unable to delete company');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Companies</h1>
          <p className="mt-2 text-sm text-muted-foreground">Create authentic company profiles with logos, domains, and metadata.</p>
        </div>
        <Button onClick={openCreate}>Add Company</Button>
      </div>

      <section className="surface p-4">
        <Input id="company-search" placeholder="Search by company name or industry" value={query} onChange={(event) => setQuery(event.target.value)} />
      </section>

      <section className="surface p-4">
        {loading ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No companies found" description="Add your first real company profile to start enriching jobs." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((company) => (
              <article key={company._id} className="rounded-2xl border border-border bg-muted/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={company.logoUrl || `https://logo.clearbit.com/${company.domain || 'example.com'}`}
                      alt={`${company.name} logo`}
                      className="h-10 w-10 rounded-lg border border-border bg-white object-contain p-1"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                    <div>
                      <p className="font-semibold">{company.name}</p>
                      <p className="text-xs text-muted-foreground">{company.industry || 'Industry not set'}</p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    {company.verified ? 'Verified' : 'Unverified'}
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{company.headquarters || 'Headquarters not set'} • {company.size || 'Size unknown'}</p>
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{company.description || 'No company description yet.'}</p>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(company)}>Edit</Button>
                  <Button size="sm" variant="ghost" className="text-rose-500 hover:text-rose-600" onClick={() => deleteCompany(company._id)}>Delete</Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Company' : 'Add Company'}>
        <form onSubmit={saveCompany} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="company-name" label="Name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} />
            <Input id="company-domain" label="Domain" value={form.domain} onChange={(event) => setForm((prev) => ({ ...prev, domain: event.target.value }))} />
            <Input id="company-website" label="Website" value={form.website} onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))} />
            <Input id="company-logo" label="Logo URL" value={form.logoUrl} onChange={(event) => setForm((prev) => ({ ...prev, logoUrl: event.target.value }))} />
            <Input id="company-industry" label="Industry" value={form.industry} onChange={(event) => setForm((prev) => ({ ...prev, industry: event.target.value }))} />
            <Input id="company-size" label="Size" value={form.size} onChange={(event) => setForm((prev) => ({ ...prev, size: event.target.value }))} />
            <Input id="company-hq" label="Headquarters" className="sm:col-span-2" value={form.headquarters} onChange={(event) => setForm((prev) => ({ ...prev, headquarters: event.target.value }))} />
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">Description</span>
            <textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} className="min-h-24 w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-accent" />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={form.verified} onChange={(event) => setForm((prev) => ({ ...prev, verified: event.target.checked }))} />
              Verified profile
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={form.isHiring} onChange={(event) => setForm((prev) => ({ ...prev, isHiring: event.target.checked }))} />
              Currently hiring
            </label>
          </div>

          <Button type="submit" className="w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Company' : 'Create Company'}</Button>
        </form>
      </Modal>
    </div>
  );
};

export default ManageCompanies;
