import type { ComponentItem, CustomizationState } from '../../types/component';

interface DataBlueprintPreviewProps {
  component: ComponentItem;
  settings?: CustomizationState;
  compact?: boolean;
}

const SCALE_MAP = {
  sm: 0.88,
  md: 1,
  lg: 1.14,
} as const;

export function DataBlueprintPreview({
  component,
  settings,
  compact = false,
}: DataBlueprintPreviewProps) {
  const config = settings ?? component.defaults;
  const primary = config.primaryColor;
  const secondary = config.secondaryColor;
  const scale = compact ? 1 : SCALE_MAP[config.size];

  return (
    <div
      className="flex h-full w-full items-center justify-center transition-transform"
      style={{
        transform: `scale(${scale})`,
        transitionDuration: `${Math.min(Math.max(config.speedMs, 150), 900)}ms`,
      }}
      aria-label={`${component.name} visual blueprint`}
    >
      {component.previewKind === 'counter' && (
        <div className="text-center">
          <div
            className={`${compact ? 'text-3xl' : 'text-5xl'} font-bold tracking-tight tabular-nums`}
            style={{ color: primary }}
          >
            12,840
          </div>
          <div className="mt-1 text-[11px] font-medium" style={{ color: 'var(--text-subtle)' }}>
            Target Value Blueprint
          </div>
        </div>
      )}

      {component.previewKind === 'counting' && (
        <div className="flex items-center gap-2.5">
          {['0', '4', '2', '8'].map((digit, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded-xl border font-mono font-semibold tabular-nums ${compact ? 'h-11 w-9 text-lg' : 'h-16 w-12 text-2xl'}`}
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: i === 3 ? primary : 'var(--border-default)',
                color: i === 3 ? primary : 'var(--text-primary)',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              {digit}
            </div>
          ))}
        </div>
      )}

      {component.previewKind === 'percentage' && (
        <div className="text-center">
          <div className="inline-flex items-baseline gap-0.5 tabular-nums">
            <span
              className={`${compact ? 'text-3xl' : 'text-5xl'} font-bold tracking-tight`}
              style={{ color: 'var(--text-primary)' }}
            >
              94.6
            </span>
            <span
              className={`${compact ? 'text-lg' : 'text-2xl'} font-semibold`}
              style={{ color: primary }}
            >
              %
            </span>
          </div>
          <div
            className="mx-auto mt-2 h-1.5 w-28 overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: '94.6%',
                background: `linear-gradient(90deg, ${primary}, ${secondary})`,
              }}
            />
          </div>
        </div>
      )}

      {component.previewKind === 'circular-progress' && (
        <div className="relative flex items-center justify-center">
          <svg
            width={compact ? 84 : 128}
            height={compact ? 84 : 128}
            viewBox="0 0 100 100"
            className="-rotate-90"
          >
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="var(--border-default)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={primary}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="251.2"
              strokeDashoffset="62.8"
            />
          </svg>
          <span
            className={`absolute font-semibold tabular-nums ${compact ? 'text-sm' : 'text-xl'}`}
            style={{ color: 'var(--text-primary)' }}
          >
            75%
          </span>
        </div>
      )}

      {component.previewKind === 'linear-progress' && (
        <div className={`w-full ${compact ? 'max-w-[180px]' : 'max-w-[280px]'}`}>
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span style={{ color: 'var(--text-secondary)' }}>Upload progress</span>
            <span className="tabular-nums" style={{ color: primary }}>
              68%
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: '68%',
                background: `linear-gradient(90deg, ${primary}, ${secondary})`,
              }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[10px]" style={{ color: 'var(--text-subtle)' }}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {component.previewKind === 'statistics' && (
        <div className={`grid grid-cols-3 gap-2 ${compact ? 'w-full max-w-[220px]' : 'w-full max-w-[340px]'}`}>
          {[
            { label: 'Users', val: '24k' },
            { label: 'Uptime', val: '99%' },
            { label: 'Growth', val: '+18%' },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="rounded-xl border p-2.5 text-center"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
              }}
            >
              <div
                className={`${compact ? 'text-sm' : 'text-lg'} font-bold tabular-nums`}
                style={{ color: i === 2 ? primary : 'var(--text-primary)' }}
              >
                {stat.val}
              </div>
              <div className="mt-0.5 text-[10px]" style={{ color: 'var(--text-subtle)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {component.previewKind === 'ticker' && (
        <div
          className="inline-flex items-center gap-1 rounded-2xl border px-3 py-2 font-mono tabular-nums"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <span className="text-sm font-medium" style={{ color: 'var(--text-subtle)' }}>
            $
          </span>
          {['1', ',', '4', '8', '2'].map((ch, i) => (
            <span
              key={i}
              className={`${compact ? 'text-xl' : 'text-3xl'} font-bold`}
              style={{ color: ch === '2' ? primary : 'var(--text-primary)' }}
            >
              {ch}
            </span>
          ))}
        </div>
      )}

      {component.previewKind === 'reveal' && (
        <div className={`w-full space-y-2 ${compact ? 'max-w-[180px]' : 'max-w-[260px]'}`}>
          <div
            className="h-3 w-3/4 rounded-full"
            style={{ background: `linear-gradient(90deg, ${primary}, ${secondary})` }}
          />
          <div className="h-2.5 w-full rounded-full" style={{ backgroundColor: 'var(--border-default)' }} />
          <div className="h-2.5 w-5/6 rounded-full" style={{ backgroundColor: 'var(--bg-muted)' }} />
          <div className="pt-1 flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: primary }}
            />
            <span className="text-[10px] font-medium" style={{ color: 'var(--text-subtle)' }}>
              Masked Reveal Frame
            </span>
          </div>
        </div>
      )}

      {component.previewKind === 'bar-chart' && (
        <div className={`flex items-end justify-center gap-2 ${compact ? 'h-20' : 'h-32'}`}>
          {[38, 62, 48, 86, 70, 94].map((h, i) => (
            <div
              key={i}
              className={`${compact ? 'w-4' : 'w-6'} rounded-t-md`}
              style={{
                height: `${h}%`,
                background:
                  i === 5 || i === 3
                    ? `linear-gradient(180deg, ${primary}, ${secondary})`
                    : 'var(--border-strong)',
                opacity: i === 5 || i === 3 ? 1 : 0.6,
              }}
            />
          ))}
        </div>
      )}

      {component.previewKind === 'data-cards' && (
        <div
          className={`rounded-xl border p-3.5 ${compact ? 'w-[190px]' : 'w-[260px]'}`}
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
              Monthly Revenue
            </span>
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
              style={{ backgroundColor: 'var(--bg-badge-accent)', color: primary }}
            >
              +14.2%
            </span>
          </div>
          <div
            className={`${compact ? 'text-xl' : 'text-2xl'} mt-1.5 font-bold tabular-nums`}
            style={{ color: 'var(--text-primary)' }}
          >
            $48,920
          </div>
          <svg viewBox="0 0 120 24" className="mt-2 h-6 w-full" fill="none">
            <path
              d="M2 20L22 14L40 16L62 8L84 11L118 3"
              stroke={primary}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {component.previewKind === 'progress-ring' && (
        <svg
          width={compact ? 88 : 132}
          height={compact ? 88 : 132}
          viewBox="0 0 120 120"
          className="-rotate-90"
        >
          <circle cx="60" cy="60" r="46" fill="none" stroke="var(--border-subtle)" strokeWidth="7" />
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke={primary}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="289"
            strokeDashoffset="68"
          />
          <circle cx="60" cy="60" r="34" fill="none" stroke="var(--border-subtle)" strokeWidth="7" />
          <circle
            cx="60"
            cy="60"
            r="34"
            fill="none"
            stroke={secondary}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="213.6"
            strokeDashoffset="78"
          />
          <circle cx="60" cy="60" r="22" fill="none" stroke="var(--border-subtle)" strokeWidth="7" />
          <circle
            cx="60"
            cy="60"
            r="22"
            fill="none"
            stroke={primary}
            strokeOpacity="0.5"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="138.2"
            strokeDashoffset="44"
          />
        </svg>
      )}

      {component.previewKind === 'live-display' && (
        <div
          className={`rounded-xl border px-4 py-3 ${compact ? 'w-[190px]' : 'w-[260px]'}`}
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-subtle)' }}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: primary }} />
            Telemetry Slot
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span
              className={`${compact ? 'text-xl' : 'text-2xl'} font-bold tabular-nums`}
              style={{ color: 'var(--text-primary)' }}
            >
              1,248
            </span>
            <span className="text-[11px] font-medium" style={{ color: secondary }}>
              req / sec
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
