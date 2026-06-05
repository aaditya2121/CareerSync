import { motion } from 'framer-motion';
import { Bookmark, BookmarkCheck, Clock3, MapPin } from 'lucide-react';

const JobCard = ({ job, applied = false, bookmarked = false, onBookmarkToggle, onOpenDetails }) => {
  const isExpired = new Date(job.deadline) < new Date();
  const daysLeft = Math.ceil((new Date(job.deadline) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="surface flex h-full flex-col p-6 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{job.companyName}</p>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">{job.role}</h3>
        </div>

        <button
          onClick={() => onBookmarkToggle(job._id)}
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
          aria-label="Toggle bookmark"
        >
          {bookmarked ? <BookmarkCheck size={18} className="text-accent" /> : <Bookmark size={18} />}
        </button>
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">{job.description}</p>

      <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Salary</p>
          <p className="mt-1 font-semibold">{job.salary}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Type</p>
          <p className="mt-1 font-semibold">{job.type || 'Full-time'}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} />
          {job.location || 'Remote'}
        </span>
        <span className={`inline-flex items-center gap-1 ${isExpired ? 'text-red-500' : ''}`}>
          <Clock3 size={14} />
          {isExpired ? 'Closed' : `${daysLeft} days left`}
        </span>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        onClick={() => onOpenDetails(job)}
        className={`mt-6 h-10 rounded-xl text-sm font-semibold ${applied ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-accent text-accent-foreground'}`}
      >
        {applied ? 'Applied' : 'View Details'}
      </motion.button>
    </motion.article>
  );
};

export default JobCard;
