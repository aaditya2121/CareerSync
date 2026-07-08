import { forwardRef } from 'react';

const Input = forwardRef(({ className = '', label, id, error, icon: Icon, ...props }, ref) => (
  <label className="block" htmlFor={id}>
    {label ? <span className="mb-2 block text-sm font-semibold">{label}</span> : null}
    <div className="relative">
      {Icon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <Icon size={16} />
        </span>
      ) : null}
      <input
        ref={ref}
        id={id}
        className={`h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 ${Icon ? 'pl-10' : ''} ${error ? 'border-rose-500 focus:border-rose-500 focus-visible:ring-rose-500/30' : 'border-border'} ${className}`}
        {...props}
      />
    </div>
    {error ? <p className="mt-1.5 text-xs text-rose-500">{error}</p> : null}
  </label>
));

Input.displayName = 'Input';

export default Input;
