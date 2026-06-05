import { motion } from 'framer-motion';

const EmptyState = ({ title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeInOut' }}
    className="surface p-8 text-center"
  >
    <h3 className="font-display text-xl font-semibold">{title}</h3>
    <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </motion.div>
);

export default EmptyState;
