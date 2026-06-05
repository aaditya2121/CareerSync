import { motion } from 'framer-motion';

const pulse = {
  duration: 16,
  repeat: Infinity,
  repeatType: 'reverse',
  ease: 'easeInOut',
};

const LiveBackground = () => {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.08),transparent_38%),radial-gradient(circle_at_80%_0%,rgba(148,163,184,0.08),transparent_32%)] dark:bg-[radial-gradient(circle_at_20%_20%,rgba(96,165,250,0.12),transparent_38%),radial-gradient(circle_at_80%_0%,rgba(71,85,105,0.18),transparent_32%)]" />

      <motion.div
        className="absolute -top-28 left-[10%] h-72 w-72 rounded-full bg-accent/10 blur-3xl"
        animate={{ x: [0, 56, -28], y: [0, 24, 0], scale: [1, 1.08, 0.98] }}
        transition={pulse}
      />
      <motion.div
        className="absolute bottom-[-140px] right-[8%] h-80 w-80 rounded-full bg-slate-500/10 blur-3xl dark:bg-slate-400/10"
        animate={{ x: [0, -42, 18], y: [0, -30, 0], scale: [1, 0.94, 1.06] }}
        transition={{ ...pulse, duration: 19 }}
      />

      <motion.div
        className="absolute inset-x-0 top-[35%] h-px bg-gradient-to-r from-transparent via-border/70 to-transparent"
        animate={{ opacity: [0.35, 0.9, 0.35], scaleX: [0.88, 1, 0.9] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute inset-x-0 top-[62%] h-px bg-gradient-to-r from-transparent via-border/55 to-transparent"
        animate={{ opacity: [0.2, 0.65, 0.2], scaleX: [0.9, 1, 0.92] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }}
      />

      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-accent/35"
          style={{ left: `${14 + i * 14}%`, top: `${18 + (i % 3) * 18}%` }}
          animate={{ y: [0, -10, 0], opacity: [0.2, 0.75, 0.2] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }}
        />
      ))}
    </div>
  );
};

export default LiveBackground;
