const Input = ({ className = '', label, id, ...props }) => (
  <label className="block" htmlFor={id}>
    {label ? <span className="mb-2 block text-sm font-semibold">{label}</span> : null}
    <input
      id={id}
      className={`h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 ${className}`}
      {...props}
    />
  </label>
);

export default Input;
