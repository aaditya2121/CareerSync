import { motion } from 'framer-motion';

const StatCard = ({ label, value, hint }) => (
  <motion.div
    whileHover={{ y: -2 }}
    transition={{ duration: 0.25, ease: 'easeInOut' }}
    className="surface p-6 shadow-card"
  >
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="mt-3 font-display text-3xl font-semibold tracking-tight">{value}</p>
    {hint ? <p className="mt-2 text-xs text-muted-foreground">{hint}</p> : null}
  </motion.div>
);

export default StatCard;
