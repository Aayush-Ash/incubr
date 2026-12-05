interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-6 w-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        fill="#141311"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="1.2"
      />
      <path
        d="M10 10L16 16M22 9.5L16 16M22.5 22L16 16M9.5 22.5L16 16"
        stroke="#D6CFC2"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="1.4" fill="#D6CFC2" fillOpacity="0.7" />
      <circle cx="22" cy="9.5" r="1.4" fill="#D6CFC2" fillOpacity="0.7" />
      <circle cx="22.5" cy="22" r="1.4" fill="#D6CFC2" fillOpacity="0.7" />
      <circle cx="9.5" cy="22.5" r="1.4" fill="#D6CFC2" fillOpacity="0.7" />
      <circle cx="16" cy="16" r="3.6" fill="#FC4D18" />
    </svg>
  );
}
