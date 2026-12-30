import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'accent' | 'blue' | 'planned' | 'ready';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const STYLES: Record<BadgeVariant, { bg: string; color: string; border: string }> = {
  neutral: {
    bg: 'var(--bg-badge-neutral)',
    color: 'var(--text-muted)',
    border: 'var(--border-subtle)',
  },
  accent: {
    bg: 'var(--bg-badge-accent)',
    color: 'var(--accent-violet)',
    border: 'var(--border-accent)',
  },
  blue: {
    bg: 'var(--bg-badge-blue)',
    color: 'var(--accent-blue)',
    border: 'transparent',
  },
  planned: {
    bg: 'var(--status-planned-bg)',
    color: 'var(--status-planned-text)',
    border: 'var(--status-planned-border)',
  },
  ready: {
    bg: 'var(--status-ready-bg)',
    color: 'var(--status-ready-text)',
    border: 'var(--status-ready-border)',
  },
};

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  const s = STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.01em] whitespace-nowrap ${className}`}
      style={{
        backgroundColor: s.bg,
        color: s.color,
        borderColor: s.border,
      }}
    >
      {children}
    </span>
  );
}
