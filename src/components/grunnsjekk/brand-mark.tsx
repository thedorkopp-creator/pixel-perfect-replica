export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-primary" />
      <path
        d="M16 6.5c-3.6 0-6.5 2.8-6.5 6.3 0 4.4 6.5 10.2 6.5 10.2s6.5-5.8 6.5-10.2c0-3.5-2.9-6.3-6.5-6.3Z"
        className="fill-primary-foreground"
      />
      <circle cx="16" cy="12.9" r="2.4" className="fill-primary" />
      <path
        d="M8 26h16"
        className="stroke-primary-foreground"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
