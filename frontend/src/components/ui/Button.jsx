import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-accent text-accent-foreground hover:opacity-95',
  secondary: 'border border-border bg-card text-foreground hover:bg-muted/50',
  ghost: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
  icon: 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
};

const sizes = {
  sm: 'h-9 px-3 text-xs font-semibold',
  md: 'h-10 px-4 text-sm font-semibold',
  lg: 'h-11 px-5 text-sm font-semibold',
  icon: 'h-10 w-10',
};

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  loading,
  motionProps,
  ...props
}, ref) => (
  <motion.button
    ref={ref}
    whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
    whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
    transition={{ duration: 0.2, ease: 'easeInOut' }}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-2 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-60 ${variants[variant]} ${sizes[variant === 'icon' ? 'icon' : size]} ${className}`}
    {...motionProps}
    {...props}
  >
    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
    {children}
  </motion.button>
));

Button.displayName = 'Button';

export default Button;
