import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Input from '../../components/ui/Input';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';
import VirtualList from '../../components/ui/VirtualList';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

const ViewStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedResume, setSelectedResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/applications/students');
        setStudents(data);
      } catch {
        toast.error('Unable to fetch students');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(
    () =>
      students.filter(
        (student) =>
          student.name.toLowerCase().includes(query.toLowerCase()) ||
          student.email.toLowerCase().includes(query.toLowerCase())
      ),
    [students, query]
  );

  const openResume = async (student) => {
    setResumeLoading(true);
    try {
      const { data } = await api.get('/auth/students/' + student._id + '/resume');
      setSelectedResume(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load resume');
      setSelectedResume(null);
    } finally {
      setResumeLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Students</h1>
        <p className="mt-2 text-sm text-muted-foreground">Virtualized directory with quick resume access for screening.</p>
      </div>

      <section className="surface p-4">
        <Input id="student-search" aria-label="Search students" placeholder="Search by name or email" value={query} onChange={(event) => setQuery(event.target.value)} />
      </section>

      <section className="surface p-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-16" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No students found" description="Try a different search query." />
        ) : (
          <VirtualList
            items={filtered}
            itemHeight={104}
            height={560}
            renderItem={(student) => (
              <div className="mx-1 rounded-xl border border-border bg-muted/30 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-sm font-bold text-accent">
                      {student.name?.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="font-semibold">{student.name}</p>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                      <p className="text-xs text-muted-foreground">Joined {new Date(student.createdAt).toLocaleDateString('en-IN')}</p>
                    </div>
                  </div>
                  {student.resume?.fileName ? (
                    <Button size="sm" variant="secondary" onClick={() => openResume(student)}>View Resume</Button>
                  ) : (
                    <span className="rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground">No resume</span>
                  )}
                </div>
              </div>
            )}
          />
        )}
      </section>

      <Modal open={Boolean(selectedResume) || resumeLoading} onClose={() => { setSelectedResume(null); setResumeLoading(false); }} title="Student Resume">
        {resumeLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-80" />
          </div>
        ) : selectedResume ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="font-semibold">{selectedResume.student.name}</p>
              <p className="text-sm text-muted-foreground">{selectedResume.student.email}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedResume.resume.fileName} - {(selectedResume.resume.size / 1024).toFixed(0)} KB - Updated {new Date(selectedResume.resume.updatedAt).toLocaleString('en-IN')}
              </p>
            </div>

            {selectedResume.resume.mimeType.includes('pdf') ? (
              <iframe title="Student resume" src={selectedResume.resume.data} className="h-[420px] w-full rounded-xl border border-border" />
            ) : (
              <div className="rounded-xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                Preview not available for this file type. Use download to view.
              </div>
            )}

            <a
              href={selectedResume.resume.data}
              download={selectedResume.resume.fileName}
              className="inline-flex h-10 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground"
            >
              Download Resume
            </a>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ViewStudents;
