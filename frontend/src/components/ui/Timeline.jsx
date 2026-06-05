import { AnimatePresence, motion } from 'framer-motion';

const Timeline = ({ history = [] }) => (
  <div className="space-y-3">
    <AnimatePresence>
      {history.map((entry, index) => (
        <motion.div
          key={`${entry.status}-${entry.changedAt}-${index}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          className="rounded-xl border border-border bg-muted/40 p-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{entry.status}</p>
              {entry.note ? <p className="mt-1 text-xs text-muted-foreground">{entry.note}</p> : null}
            </div>
            <p className="text-xs text-muted-foreground">{new Date(entry.changedAt).toLocaleString('en-IN')}</p>
          </div>
          {entry.changedBy?.name ? (
            <p className="mt-2 text-xs text-muted-foreground">Updated by {entry.changedBy.name}</p>
          ) : null}
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

export default Timeline;
