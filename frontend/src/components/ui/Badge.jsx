import { APPLICATION_STATUS_COLORS, JOB_STATUS_COLORS } from '../../constants/statuses';

const Badge = ({ value, type = 'application', className = '' }) => {
  const colorMap = type === 'job' ? JOB_STATUS_COLORS : APPLICATION_STATUS_COLORS;
  const classes = colorMap[value] || 'bg-muted text-muted-foreground border-border';

  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${classes} ${className}`}>{value}</span>;
};

export default Badge;
