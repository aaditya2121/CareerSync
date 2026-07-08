import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(({ className = '', label, id, children, error, ...props }, ref) => (
  <label className="block" htmlFor={id}>
    {label ? <span className="mb-2 block text-sm font-semibold">{label}</span> : null}
    <div className="relative">
      <select
        ref={ref}
        id={id}
        className={`h-11 w-full appearance-none rounded-xl border bg-background px-3 pr-9 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 ${error ? 'border-rose-500' : 'border-border'} ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
    {error ? <p className="mt-1.5 text-xs text-rose-500">{error}</p> : null}
  </label>
));

Select.displayName = 'Select';

export default Select;
