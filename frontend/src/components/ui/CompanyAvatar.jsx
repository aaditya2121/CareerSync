const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CO';

const CompanyAvatar = ({ companyName, logoUrl, domain, size = 'md', className = '' }) => {
  const pixelSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const resolvedLogo = logoUrl || (domain ? `https://logo.clearbit.com/${domain}` : '');

  return (
    <div className={`relative ${pixelSize} ${className}`} aria-label={`${companyName || 'Company'} logo`}>
      {resolvedLogo ? (
        <img
          src={resolvedLogo}
          alt={`${companyName || 'Company'} logo`}
          className={`${pixelSize} rounded-md border border-border bg-white object-contain p-1`}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
            const fallback = event.currentTarget.nextElementSibling;
            if (fallback) fallback.classList.remove('hidden');
          }}
        />
      ) : null}
      <div
        className={`${resolvedLogo ? 'hidden' : ''} ${pixelSize} absolute inset-0 flex items-center justify-center rounded-md border border-border bg-gradient-to-br from-slate-600/40 to-blue-500/40 text-[10px] font-semibold text-white`}
      >
        {getInitials(companyName)}
      </div>
    </div>
  );
};

export default CompanyAvatar;
