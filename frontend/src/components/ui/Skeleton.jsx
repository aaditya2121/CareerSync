import { motion } from 'framer-motion';

const Skeleton = ({ className = '' }) => (
  <motion.div
    initial={{ opacity: 0.4 }}
    animate={{ opacity: [0.4, 0.7, 0.4] }}
    transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
    className={`rounded-xl bg-muted ${className}`}
  />
);

export default Skeleton;
