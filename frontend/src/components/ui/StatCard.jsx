import { motion } from 'framer-motion';
import useCountUp from '../../hooks/useCountUp';

const StatCard = ({ label, value, hint, icon: Icon, trend }) => {
  const animated = useCountUp(typeof value === 'number' ? value : 0, 800);
  const displayValue = typeof value === 'number' ? animated : value;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="surface relative overflow-hidden p-6"
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent/60 via-accent/30 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon ? (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <Icon size={18} />
          </span>
        ) : null}
      </div>

      <p className="mt-3 font-display text-3xl font-semibold tracking-tight">{displayValue}</p>

      {trend != null ? (
        <p className={`mt-2 text-xs font-medium ${trend >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% from last period
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </motion.div>
  );
};

export default StatCard;
