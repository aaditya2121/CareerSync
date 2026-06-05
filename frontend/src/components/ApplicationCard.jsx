import { motion } from 'framer-motion';

const statusClasses = {
  Pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-300',
  Selected: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
  Rejected: 'bg-rose-500/10 text-rose-600 dark:text-rose-300',
};

const ApplicationCard = ({ application }) => {
  const date = new Date(application.appliedDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="surface p-6 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold">{application.jobId?.role || 'Role unavailable'}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{application.jobId?.companyName || 'Unknown company'}</p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[application.status] || statusClasses.Pending}`}>
          {application.status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Salary</p>
          <p className="mt-1 font-semibold">{application.jobId?.salary || '-'}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Applied On</p>
          <p className="mt-1 font-semibold">{date}</p>
        </div>
      </div>
    </motion.article>
  );
};

export default ApplicationCard;
