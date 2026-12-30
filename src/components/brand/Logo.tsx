interface LogoProps {
  compact?: boolean;
  className?: string;
}

export function Logo({ compact = false, className = '' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-[10px] shadow-sm"
        style={{ background: 'var(--accent-gradient)' }}
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 2.5L21 18.5H3L12 2.5Z"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12 2.5V18.5"
            stroke="white"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          <path
            d="M12 11.5L21 18.5"
            stroke="white"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5 tracking-tight">
          <span
            className="text-[15px] font-extrabold tracking-[0.04em]"
            style={{ color: 'var(--text-primary)' }}
          >
            VAB
          </span>
          <span
            className="text-[15px] font-semibold tracking-[0.08em]"
            style={{ color: 'var(--accent-violet)' }}
          >
            PRISM
          </span>
        </span>
      )}
    </span>
  );
}
