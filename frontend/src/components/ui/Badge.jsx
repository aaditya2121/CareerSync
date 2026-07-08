import { APPLICATION_STATUS_COLORS, JOB_STATUS_COLORS } from '../../constants/statuses';

const Badge = ({ value, type = 'application', className = '', size = 'md', dot = false }) => {
  const colorMap = type === 'job' ? JOB_STATUS_COLORS : APPLICATION_STATUS_COLORS;
  const classes = colorMap[value] || 'bg-muted text-muted-foreground border-border';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${sizeClasses} ${classes} ${className}`}>
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-dot" /> : null}
      {value}
    </span>
  );
};

export default Badge;
