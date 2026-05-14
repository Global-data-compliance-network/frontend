export function GdcnLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="4" y="4" width="10" height="10" rx="2" fill="#2563eb" />
      <rect x="18" y="4" width="10" height="10" rx="2" fill="#2563eb" opacity="0.35" />
      <rect x="4" y="18" width="10" height="10" rx="2" fill="#2563eb" opacity="0.6" />
      <rect x="18" y="18" width="10" height="10" rx="2" fill="#2563eb" />
    </svg>
  )
}
