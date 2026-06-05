import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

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

const NotificationCenter = () => {
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=20');
      setItems(data.items || []);
      setUnread(data.unread || 0);
    } catch {
      setItems([]);
      setUnread(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const onOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, read: true, readAt: new Date().toISOString() } : item)));
      setUnread((prev) => Math.max(0, prev - 1));
    } catch {
      // noop
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setItems((prev) => prev.map((item) => ({ ...item, read: true, readAt: new Date().toISOString() })));
      setUnread(0);
    } catch {
      // noop
    }
  };

  const summaryLabel = useMemo(() => {
    if (unread === 0) return 'No new alerts';
    if (unread === 1) return '1 new alert';
    return `${unread} new alerts`;
  }, [unread]);

  return (
    <div className="relative z-[70]" ref={panelRef}>
      <button
        className="relative h-10 w-10 rounded-xl border border-border text-muted-foreground"
        aria-label="Notifications"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Bell size={16} className="mx-auto" />
        {unread > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="absolute right-0 z-[80] mt-2 w-[360px] max-w-[92vw] rounded-2xl border border-border bg-card p-3 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-muted-foreground">{summaryLabel}</p>
              </div>
              <button
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            </div>

            <div className="max-h-96 space-y-2 overflow-auto pr-1">
              {loading ? <p className="text-sm text-muted-foreground">Loading alerts...</p> : null}
              {!loading && items.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : null}
              {items.map((item, index) => (
                <motion.button
                  key={item._id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(index * 0.02, 0.16), ease: 'easeInOut' }}
                  className={`w-full rounded-xl border p-3 text-left transition ${item.read ? 'border-border bg-card' : 'border-accent/30 bg-accent/5'}`}
                  onClick={() => {
                    if (!item.read) {
                      handleMarkRead(item._id);
                    }
                    if (item.link) navigate(item.link);
                    setOpen(false);
                  }}
                >
                  <p className="text-sm font-semibold">{item.title}</p>
                  {item.message ? <p className="mt-1 text-xs text-muted-foreground">{item.message}</p> : null}
                  <p className="mt-2 text-[11px] text-muted-foreground">{formatTimeAgo(item.createdAt)}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;
