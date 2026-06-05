import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import Skeleton from './Skeleton';

const formatTimeAgo = (value) => {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const ActivityFeed = ({ limit = 12, compact = false }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let source;
    let cancelled = false;

    const load = async () => {
      try {
        const { data } = await api.get(`/activities?limit=${limit}`);
        if (!cancelled) {
          setActivities(data);
        }
      } catch {
        if (!cancelled) {
          setActivities([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    try {
      const user = JSON.parse(localStorage.getItem('careersync_user') || 'null');
      if (user?.token) {
        source = new EventSource(`/api/activities/stream?token=${encodeURIComponent(user.token)}`);
        source.addEventListener('activity', (event) => {
          const payload = JSON.parse(event.data);
          setActivities((prev) => [payload, ...prev].slice(0, limit));
        });
      }
    } catch {
      // noop fallback
    }

    return () => {
      cancelled = true;
      if (source) source.close();
    };
  }, [limit]);

  const content = useMemo(() => {
    if (loading) {
      return Array.from({ length: compact ? 4 : 6 }).map((_, index) => <Skeleton key={index} className="h-16" />);
    }

    if (activities.length === 0) {
      return <p className="text-sm text-muted-foreground">No recent activity yet.</p>;
    }

    return activities.map((activity) => (
      <article key={activity._id} className="rounded-xl border border-border bg-muted/40 p-3">
        <p className="text-sm font-semibold">{activity.title}</p>
        {activity.description ? <p className="mt-1 text-xs text-muted-foreground">{activity.description}</p> : null}
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{activity.actorName || 'System'}</span>
          <span>{formatTimeAgo(activity.createdAt)}</span>
        </div>
      </article>
    ));
  }, [activities, loading, compact]);

  return (
    <section className="surface p-4">
      <h3 className="font-display text-lg font-semibold">Live Activity</h3>
      <p className="mt-1 text-xs text-muted-foreground">Real-time updates across jobs, applications, and company changes.</p>
      <div className="mt-4 space-y-2">{content}</div>
    </section>
  );
};

export default ActivityFeed;
