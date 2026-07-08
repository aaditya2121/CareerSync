const Skeleton = ({ className = '', variant = 'rectangular' }) => {
  const base = 'shimmer';
  const shape =
    variant === 'circular'
      ? 'rounded-full'
      : variant === 'text'
        ? 'rounded-md h-4'
        : 'rounded-xl';

  return <div className={`${base} ${shape} ${className}`} />;
};

export default Skeleton;
