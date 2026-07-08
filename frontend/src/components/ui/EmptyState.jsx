import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';

const EmptyState = ({ title, description, action, icon: Icon = Inbox }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: 'easeInOut' }}
    className="surface p-10 text-center"
  >
    <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
      <Icon size={24} />
    </span>
    <h3 className="font-display text-xl font-semibold">{title}</h3>
    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </motion.div>
);

export default EmptyState;
