interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  subtitle?: string;
}

const SIZE_CLASSES = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-11 w-11",
} as const;

export function BrandLogo({ size = "md", subtitle }: BrandLogoProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-xl shadow-xs`}
      >
        <defs>
          <linearGradient
            id="sakuku-logo-grad"
            x1="6"
            y1="6"
            x2="58"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#sakuku-logo-grad)" />
        <rect
          x="14"
          y="21"
          width="36"
          height="26"
          rx="6"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FFFFFF"
          strokeWidth="2.75"
        />
        <path
          d="M18 21V18.5C18 16.567 19.567 15 21.5 15H41.5C43.433 15 45 16.567 45 18.5V21"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        <rect x="36" y="29" width="14" height="10" rx="5" fill="#FFFFFF" />
        <circle cx="41" cy="34" r="2.25" fill="#059669" />
      </svg>

      <div className="min-w-0">
        <span className="block truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          SakuKu
        </span>
        {subtitle && (
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
