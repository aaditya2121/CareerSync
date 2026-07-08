import { AnimatePresence, motion } from 'framer-motion';
import { APPLICATION_STATUS_COLORS } from '../../constants/statuses';

const dotColor = {
  Applied: 'bg-slate-400',
  Shortlisted: 'bg-indigo-400',
  Interview: 'bg-amber-400',
  Selected: 'bg-emerald-400',
  Rejected: 'bg-rose-400',
};

const Timeline = ({ history = [] }) => (
  <div className="relative space-y-0">
    {/* Vertical connecting line */}
    {history.length > 1 ? (
      <div className="absolute left-[11px] top-3 bottom-3 w-px bg-border" />
    ) : null}

    <AnimatePresence>
      {history.map((entry, index) => (
        <motion.div
          key={`${entry.status}-${entry.changedAt}-${index}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut', delay: index * 0.05 }}
          className="relative flex gap-4 pb-4 last:pb-0"
        >
          {/* Dot */}
          <div className="relative z-10 mt-1.5 flex-shrink-0">
            <span className={`block h-[9px] w-[9px] rounded-full ring-4 ring-card ${dotColor[entry.status] || 'bg-muted-foreground'}`} />
          </div>

          {/* Content */}
          <div className="flex-1 rounded-xl border border-border bg-muted/30 p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{entry.status}</p>
                {entry.note ? <p className="mt-1 text-xs text-muted-foreground">{entry.note}</p> : null}
              </div>
              <p className="text-xs text-muted-foreground whitespace-nowrap">{new Date(entry.changedAt).toLocaleString('en-IN')}</p>
            </div>
            {entry.changedBy?.name ? (
              <p className="mt-2 text-xs text-muted-foreground">Updated by {entry.changedBy.name}</p>
            ) : null}
          </div>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

export default Timeline;
