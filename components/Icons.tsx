type IconProps = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
};

export function CrossIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5v17M6.5 9.5h11" />
    </svg>
  );
}

export function HeartIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 20s-7.2-4.4-9-8.7C1.5 7.8 3.7 4.5 7.1 4.5c2 0 3.4 1.2 4.9 3 1.5-1.8 2.9-3 4.9-3 3.4 0 5.6 3.3 4.1 6.8C19.2 15.6 12 20 12 20Z" />
    </svg>
  );
}

export function EyeIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 5.5c-5 0-9 4.2-9 6.5s4 6.5 9 6.5 9-4.2 9-6.5-4-6.5-9-6.5Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function PenIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m4 20 4.2-1.1L19 8.1 15.9 5 5.1 15.8 4 20Z" />
      <path d="m14.4 6.5 3.1 3.1" />
    </svg>
  );
}

export function SparkleIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m12 3 1.7 4.6L18.5 9l-4.8 1.4L12 15l-1.7-4.6L5.5 9l4.8-1.4L12 3Z" />
      <path d="M18.5 15.5 19 17l1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5Z" />
    </svg>
  );
}

export function ArrowIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 12h15m-5-5 5 5-5 5" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function RefreshIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M20 11a8 8 0 1 0-2.4 6.7" />
      <path d="M20 4v7h-7" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function QuoteIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M10.5 11H6.5V7.5h5.5V14c0 3-2 5-5 5v-2c1.7 0 3.5-1.2 3.5-3v-3Z" />
      <path d="M19 11h-4V7.5h5.5V14c0 3-2 5-5 5v-2c1.7 0 3.5-1.2 3.5-3v-3Z" />
    </svg>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" />
    </svg>
  );
}
