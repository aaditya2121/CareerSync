import { motion } from 'framer-motion';

const variants = {
  primary: 'bg-accent text-accent-foreground hover:opacity-95',
  secondary: 'border border-border bg-card text-foreground hover:bg-muted/50',
  ghost: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
};

const sizes = {
  sm: 'h-9 px-3 text-xs font-semibold',
  md: 'h-10 px-4 text-sm font-semibold',
  lg: 'h-11 px-5 text-sm font-semibold',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  motionProps,
  ...props
}) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.02 }}
    whileTap={{ scale: disabled ? 1 : 0.98 }}
    transition={{ duration: 0.2, ease: 'easeInOut' }}
    disabled={disabled}
    className={`inline-flex items-center justify-center gap-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
    {...motionProps}
    {...props}
  >
    {children}
  </motion.button>
);

export default Button;
