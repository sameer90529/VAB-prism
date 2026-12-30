import type {
  BarDatum,
  CodeFormat,
  ComponentItem,
  CustomizationState,
  DataCardItem,
  EasingPreset,
  RingDatum,
  StatItem,
} from '../types/component';

function escJs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n');
}

function escHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const EASING_JS = `function applyEasing(t, preset) {
  var x = Math.max(0, Math.min(1, t));
  switch (preset) {
    case 'linear': return x;
    case 'easeOutCubic': return 1 - Math.pow(1 - x, 3);
    case 'easeOutQuart': return 1 - Math.pow(1 - x, 4);
    case 'easeInOutCubic': return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'easeOutExpo': return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    default: return 1 - Math.pow(1 - x, 3);
  }
}`;

const EASING_TS = `export type EasingPreset =
  | 'linear'
  | 'easeOutCubic'
  | 'easeOutQuart'
  | 'easeInOutCubic'
  | 'easeOutExpo';

function applyEasing(t: number, preset: EasingPreset): number {
  const x = Math.max(0, Math.min(1, t));
  switch (preset) {
    case 'linear': return x;
    case 'easeOutCubic': return 1 - Math.pow(1 - x, 3);
    case 'easeOutQuart': return 1 - Math.pow(1 - x, 4);
    case 'easeInOutCubic': return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'easeOutExpo': return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
  }
}`;

const DEFAULT_STATS: StatItem[] = [
  { label: 'Active Users', value: 24800, suffix: '+', delta: '+18.4%' },
  { label: 'Uptime SLA', value: 99.9, suffix: '%', delta: '+0.2%' },
  { label: 'Monthly Revenue', value: 48200, prefix: '$', delta: '+12.1%' },
];

const DEFAULT_BARS: BarDatum[] = [
  { label: 'Jan', value: 42 },
  { label: 'Feb', value: 68 },
  { label: 'Mar', value: 54 },
  { label: 'Apr', value: 86 },
  { label: 'May', value: 73 },
  { label: 'Jun', value: 94 },
];

const DEFAULT_CARDS: DataCardItem[] = [
  { title: 'Monthly Revenue', value: 48920, prefix: '$', delta: '+14.2%', positive: true, series: [22, 30, 28, 38, 35, 48, 52] },
  { title: 'New Signups', value: 1840, suffix: '', delta: '+9.6%', positive: true, series: [18, 22, 20, 29, 31, 34, 41] },
];

const DEFAULT_RINGS: RingDatum[] = [
  { label: 'Performance', value: 88, color: '#6d4aff' },
  { label: 'Accessibility', value: 74, color: '#2563eb' },
  { label: 'Coverage', value: 62, color: '#10b981' },
];

function genAnimatedStatistics(format: CodeFormat, s: CustomizationState) {
  const items = s.statItems ?? DEFAULT_STATS;
  const columns = s.columns ?? 3;
  const durationMs = s.speedMs;
  const staggerMs = s.staggerMs ?? 140;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const fontSize = s.fontSize ?? 28;
  const showLabels = s.showLabels ?? true;
  const useGrouping = s.useGrouping ?? true;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

export interface StatItem {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta?: string;
}

const DEFAULT_ITEMS: StatItem[] = ${JSON.stringify(items, null, 2)};

export function AnimatedStatistics({
  items = DEFAULT_ITEMS,
  columns = ${columns},
  durationMs = ${durationMs},
  staggerMs = ${staggerMs},
  easing = '${easing}' as EasingPreset,
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  fontSize = ${fontSize},
  showLabels = ${showLabels},
  useGrouping = ${useGrouping},
}) {
  const totalDuration = durationMs + Math.max(0, items.length - 1) * staggerMs;
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * totalDuration;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, totalDuration));
    pausedRef.current = next;
    setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [totalDuration]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pausedRef.current = 1; setProgress(1); setState('completed'); return;
    }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [startFrom, stop]);

  const elapsed = progress * totalDuration;
  const colsClass = columns === 4 ? 'grid-cols-2 lg:grid-cols-4' : columns === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className={\`grid gap-3.5 \${colsClass}\`}>
        {items.map((item, idx) => {
          const localRaw = Math.max(0, Math.min(1, (elapsed - idx * staggerMs) / Math.max(100, durationMs)));
          const eased = applyEasing(localRaw, easing);
          const decimals = Number.isInteger(item.value) ? 0 : 1;
          const val = new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping }).format(item.value * eased);
          const neg = (item.delta || '').trim().startsWith('-');
          return (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" style={{ opacity: 0.3 + eased * 0.7, transform: \`translateY(\${(1 - eased) * 10}px)\` }}>
              {showLabels && <div className="text-xs font-medium text-slate-500">{item.label}</div>}
              <div className="mt-2 font-bold tabular-nums" style={{ fontSize, color: idx % 2 === 0 ? primaryColor : secondaryColor }}>
                {item.prefix}{val}{item.suffix}
              </div>
              {item.delta && (
                <span className={\`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold \${neg ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}\`}>
                  {item.delta}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'AnimatedStatistics.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Animated Statistics — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .wrap { width: min(94vw, 720px); }
    .grid { display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 14px; }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #ffffff; border: 1px solid #e2e5ec; border-radius: 16px; padding: 20px; box-shadow: 0 2px 8px rgba(15,17,21,0.04); }
    .label { font-size: 12px; font-weight: 500; color: #5f6675; }
    .val { margin-top: 8px; font-size: ${fontSize}px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.1; }
    .delta { margin-top: 10px; display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: #ecfdf3; color: #059669; }
    .delta.neg { background: #fef2f2; color: #ef4444; }
    .controls { margin-top: 18px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="grid" id="statsGrid"></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const ITEMS = ${JSON.stringify(items)};
    const CONFIG = { durationMs: ${durationMs}, staggerMs: ${staggerMs}, easing: '${easing}', primary: '${primaryColor}', secondary: '${secondaryColor}', showLabels: ${showLabels}, useGrouping: ${useGrouping} };
    const total = CONFIG.durationMs + Math.max(0, ITEMS.length - 1) * CONFIG.staggerMs;
    ${EASING_JS}
    const grid = document.getElementById('statsGrid');
    const toggleBtn = document.getElementById('toggleBtn');
    const nodes = ITEMS.map((item, idx) => {
      const card = document.createElement('div');
      card.className = 'card';
      const label = document.createElement('div');
      label.className = 'label';
      label.textContent = item.label;
      if (CONFIG.showLabels) card.appendChild(label);
      const val = document.createElement('div');
      val.className = 'val';
      val.style.color = idx % 2 === 0 ? CONFIG.primary : CONFIG.secondary;
      card.appendChild(val);
      if (item.delta) {
        const d = document.createElement('span');
        d.className = 'delta' + (String(item.delta).trim().startsWith('-') ? ' neg' : '');
        d.textContent = item.delta;
        card.appendChild(d);
      }
      grid.appendChild(card);
      return { card, val, item };
    });
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const elapsed = p * total;
      nodes.forEach((n, idx) => {
        const raw = Math.max(0, Math.min(1, (elapsed - idx * CONFIG.staggerMs) / Math.max(100, CONFIG.durationMs)));
        const eased = applyEasing(raw, CONFIG.easing);
        const dec = Number.isInteger(n.item.value) ? 0 : 1;
        const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: CONFIG.useGrouping }).format(n.item.value * eased);
        n.val.textContent = (n.item.prefix || '') + formatted + (n.item.suffix || '');
        n.card.style.opacity = (0.3 + eased * 0.7).toFixed(2);
        n.card.style.transform = 'translateY(' + ((1 - eased) * 10).toFixed(1) + 'px)';
      });
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * total;
      progress = Math.min(1, (now - start) / total);
      render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn();
      raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); }
      else startFrom(progress >= 1 ? 0 : progress);
    });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'animated-statistics.html', language: 'html' };
}

function genNumberTicker(format: CodeFormat, s: CustomizationState) {
  const targetValue = s.targetValue ?? 14829;
  const decimals = s.decimals ?? 0;
  const useGrouping = s.useGrouping ?? true;
  const prefix = s.prefix ?? '$';
  const suffix = s.suffix ?? '';
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutExpo';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const fontSize = s.fontSize ?? 48;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function NumberTicker({
  targetValue = ${targetValue},
  decimals = ${decimals},
  useGrouping = ${useGrouping},
  prefix = '${escJs(prefix)}',
  suffix = '${escJs(suffix)}',
  durationMs = ${durationMs},
  easing = '${easing}' as EasingPreset,
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  fontSize = ${fontSize},
}) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next;
    setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [durationMs]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = 1; setProgress(1); setState('completed'); return; }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [targetValue, durationMs, easing, startFrom, stop]);

  const eased = applyEasing(progress, easing);
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping }).format(Math.abs(targetValue));
  const chars = \`\${targetValue < 0 ? '-' : ''}\${prefix}\${formatted}\${suffix}\`.split('');
  const cellHeight = Math.round(fontSize * 1.28);
  const digitCount = chars.filter((c) => /\\d/.test(c)).length;
  let col = 0;

  return (
    <div className="inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-7 py-8 shadow-sm">
      <div className="inline-flex items-center font-mono font-bold tabular-nums" style={{ fontSize, height: cellHeight }}>
        {chars.map((ch, idx) => {
          if (!/\\d/.test(ch)) {
            return <span key={idx} className="flex items-center justify-center px-0.5 leading-none" style={{ color: secondaryColor, height: cellHeight }}>{ch}</span>;
          }
          const digit = Number(ch);
          const colIdx = col++;
          const travel = digit + (colIdx === digitCount - 1 ? 10 : 0);
          const loopPos = (travel * eased) % 10;
          return (
            <div key={idx} className="relative overflow-hidden" style={{ width: Math.max(24, fontSize * 0.64), height: cellHeight }}>
              <div className="flex flex-col" style={{ transform: \`translate3d(0, \${-loopPos * cellHeight}px, 0)\` }}>
                {[...DIGITS, 0].map((d, i) => (
                  <span key={i} className="flex items-center justify-center leading-none" style={{ height: cellHeight, color: colIdx === digitCount - 1 ? primaryColor : '#0f1115' }}>{d}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'NumberTicker.tsx', language: 'tsx' };
  }

  const cellHeight = Math.round(fontSize * 1.28);
  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Number Ticker — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; }
    .card { padding: 32px 28px; border-radius: 16px; background: #ffffff; border: 1px solid #e2e5ec; box-shadow: 0 4px 18px rgba(15,17,21,0.06); text-align: center; }
    .row { display: inline-flex; align-items: center; font-family: ui-monospace, monospace; font-weight: 700; font-size: ${fontSize}px; height: ${cellHeight}px; }
    .sep { color: ${secondaryColor}; padding: 0 2px; line-height: 1; }
    .reel { position: relative; width: ${Math.max(24, Math.round(fontSize * 0.64))}px; height: ${cellHeight}px; overflow: hidden; }
    .strip { display: flex; flex-direction: column; }
    .digit { height: ${cellHeight}px; display: flex; align-items: center; justify-content: center; line-height: 1; color: #0f1115; }
    .reel.accent .digit { color: ${primaryColor}; }
    .controls { margin-top: 22px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card">
    <div class="row" id="tickerRow"></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const CONFIG = { targetValue: ${targetValue}, decimals: ${decimals}, useGrouping: ${useGrouping}, prefix: '${escJs(prefix)}', suffix: '${escJs(suffix)}', durationMs: ${durationMs}, easing: '${easing}', cellHeight: ${cellHeight} };
    ${EASING_JS}
    const row = document.getElementById('tickerRow');
    const toggleBtn = document.getElementById('toggleBtn');
    const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: CONFIG.decimals, maximumFractionDigits: CONFIG.decimals, useGrouping: CONFIG.useGrouping }).format(Math.abs(CONFIG.targetValue));
    const chars = ((CONFIG.targetValue < 0 ? '-' : '') + CONFIG.prefix + formatted + CONFIG.suffix).split('');
    const digitCount = chars.filter((c) => /\\d/.test(c)).length;
    const reels = [];
    let col = 0;
    chars.forEach((ch) => {
      if (!/\\d/.test(ch)) {
        const sep = document.createElement('span');
        sep.className = 'sep'; sep.textContent = ch; row.appendChild(sep);
      } else {
        const isLast = col === digitCount - 1;
        const reel = document.createElement('div');
        reel.className = 'reel' + (isLast ? ' accent' : '');
        const strip = document.createElement('div');
        strip.className = 'strip';
        for (let d = 0; d <= 10; d++) {
          const cell = document.createElement('span');
          cell.className = 'digit'; cell.textContent = String(d % 10); strip.appendChild(cell);
        }
        reel.appendChild(strip); row.appendChild(reel);
        reels.push({ strip, travel: Number(ch) + (isLast ? 10 : 0) });
        col++;
      }
    });
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const eased = applyEasing(p, CONFIG.easing);
      reels.forEach((r) => {
        const pos = (r.travel * eased) % 10;
        r.strip.style.transform = 'translate3d(0,' + (-pos * CONFIG.cellHeight).toFixed(2) + 'px,0)';
      });
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - start) / Math.max(100, CONFIG.durationMs));
      render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn(); raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); }
      else startFrom(progress >= 1 ? 0 : progress);
    });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'number-ticker.html', language: 'html' };
}

function genDataRevealAnimation(format: CodeFormat, s: CustomizationState) {
  const items = s.statItems ?? DEFAULT_STATS;
  const revealDirection = s.revealDirection ?? 'up';
  const durationMs = s.speedMs;
  const staggerMs = s.staggerMs ?? 150;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const showLabels = s.showLabels ?? true;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

export interface RevealItem { label: string; value: number; prefix?: string; suffix?: string; delta?: string; }
const DEFAULT_ITEMS: RevealItem[] = ${JSON.stringify(items, null, 2)};

export function DataRevealAnimation({
  items = DEFAULT_ITEMS,
  revealDirection = '${revealDirection}' as 'up' | 'down' | 'left',
  durationMs = ${durationMs},
  staggerMs = ${staggerMs},
  easing = '${easing}' as EasingPreset,
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  showLabels = ${showLabels},
}) {
  const total = durationMs + Math.max(0, items.length - 1) * staggerMs;
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * total;
    const next = Math.min(1, (now - startRef.current) / total);
    pausedRef.current = next; setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [total]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = 1; setProgress(1); setState('completed'); return; }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [revealDirection, durationMs, staggerMs, startFrom, stop]);

  const elapsed = progress * total;
  return (
    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="divide-y divide-slate-100">
        {items.map((item, idx) => {
          const raw = Math.max(0, Math.min(1, (elapsed - idx * staggerMs) / Math.max(100, durationMs)));
          const eased = applyEasing(raw, easing);
          const pct = ((1 - eased) * 100).toFixed(1);
          const clipPath = revealDirection === 'left' ? \`inset(0 \${pct}% 0 0)\` : revealDirection === 'down' ? \`inset(0 0 \${pct}% 0)\` : \`inset(\${pct}% 0 0 0)\`;
          const transform = revealDirection === 'left' ? \`translateX(\${(1 - eased) * -18}px)\` : revealDirection === 'down' ? \`translateY(\${(1 - eased) * -14}px)\` : \`translateY(\${(1 - eased) * 14}px)\`;
          return (
            <div key={idx} className="overflow-hidden py-3.5">
              <div className="flex items-center justify-between gap-4" style={{ clipPath, opacity: eased, transform }}>
                <div>
                  {showLabels && <div className="text-sm font-semibold text-slate-900">{item.label}</div>}
                  {item.delta && <div className="text-xs font-medium" style={{ color: secondaryColor }}>{item.delta}</div>}
                </div>
                <div className="font-mono text-xl font-bold tabular-nums" style={{ color: idx % 2 === 0 ? primaryColor : secondaryColor }}>
                  {item.prefix}{item.value.toLocaleString('en-US')}{item.suffix}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'DataRevealAnimation.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Data Reveal Animation — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .card { width: min(94vw, 520px); background: #fff; border: 1px solid #e2e5ec; border-radius: 16px; padding: 24px; box-shadow: 0 4px 16px rgba(15,17,21,0.05); }
    .row { overflow: hidden; padding: 14px 0; border-bottom: 1px solid #ebedf2; }
    .row:last-child { border-bottom: none; }
    .inner { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .label { font-size: 14px; font-weight: 600; color: #0f1115; }
    .delta { font-size: 12px; color: ${secondaryColor}; margin-top: 2px; }
    .val { font-family: ui-monospace, monospace; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .controls { margin-top: 18px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card">
    <div id="feed"></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const ITEMS = ${JSON.stringify(items)};
    const CONFIG = { direction: '${revealDirection}', durationMs: ${durationMs}, staggerMs: ${staggerMs}, easing: '${easing}', primary: '${primaryColor}', secondary: '${secondaryColor}', showLabels: ${showLabels} };
    const total = CONFIG.durationMs + Math.max(0, ITEMS.length - 1) * CONFIG.staggerMs;
    ${EASING_JS}
    const feed = document.getElementById('feed');
    const toggleBtn = document.getElementById('toggleBtn');
    const rows = ITEMS.map((item, idx) => {
      const r = document.createElement('div'); r.className = 'row';
      const inner = document.createElement('div'); inner.className = 'inner';
      const left = document.createElement('div');
      if (CONFIG.showLabels) { const l = document.createElement('div'); l.className = 'label'; l.textContent = item.label; left.appendChild(l); }
      if (item.delta) { const d = document.createElement('div'); d.className = 'delta'; d.textContent = item.delta; left.appendChild(d); }
      const val = document.createElement('div'); val.className = 'val'; val.style.color = idx % 2 === 0 ? CONFIG.primary : CONFIG.secondary;
      val.textContent = (item.prefix || '') + Number(item.value).toLocaleString('en-US') + (item.suffix || '');
      inner.appendChild(left); inner.appendChild(val); r.appendChild(inner); feed.appendChild(r);
      return inner;
    });
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const elapsed = p * total;
      rows.forEach((inner, idx) => {
        const raw = Math.max(0, Math.min(1, (elapsed - idx * CONFIG.staggerMs) / Math.max(100, CONFIG.durationMs)));
        const eased = applyEasing(raw, CONFIG.easing);
        const pct = ((1 - eased) * 100).toFixed(1);
        inner.style.clipPath = CONFIG.direction === 'left' ? 'inset(0 ' + pct + '% 0 0)' : CONFIG.direction === 'down' ? 'inset(0 0 ' + pct + '% 0)' : 'inset(' + pct + '% 0 0 0)';
        inner.style.opacity = eased.toFixed(3);
        inner.style.transform = CONFIG.direction === 'left' ? 'translateX(' + ((1 - eased) * -18).toFixed(1) + 'px)' : 'translateY(' + ((1 - eased) * (CONFIG.direction === 'down' ? -14 : 14)).toFixed(1) + 'px)';
      });
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * total;
      progress = Math.min(1, (now - start) / total); render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn(); raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => { if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); } else startFrom(progress >= 1 ? 0 : progress); });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'data-reveal-animation.html', language: 'html' };
}

function genInteractiveBarChart(format: CodeFormat, s: CustomizationState) {
  const data = s.barData ?? DEFAULT_BARS;
  const orientation = s.chartOrientation ?? 'vertical';
  const maxValue = s.maxValue ?? 100;
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const showValues = s.showValues ?? true;
  const showLabels = s.showLabels ?? true;
  const showGrid = s.showGrid ?? true;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

export interface BarDatum { label: string; value: number; color?: string; }
const DEFAULT_DATA: BarDatum[] = ${JSON.stringify(data, null, 2)};

export function InteractiveBarChart({
  data = DEFAULT_DATA,
  orientation = '${orientation}' as 'vertical' | 'horizontal',
  maxValue = ${maxValue},
  durationMs = ${durationMs},
  easing = '${easing}' as EasingPreset,
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  showValues = ${showValues},
  showLabels = ${showLabels},
  showGrid = ${showGrid},
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);
  const max = Math.max(1, maxValue || Math.max(...data.map((d) => d.value), 1));

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next; setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [durationMs]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = 1; setProgress(1); setState('completed'); return; }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [orientation, max, durationMs, startFrom, stop]);

  const eased = applyEasing(progress, easing);
  const active = hovered !== null ? data[hovered] : null;

  return (
    <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex min-h-[24px] items-center justify-between text-xs">
        <span className="font-semibold text-slate-700">{orientation === 'vertical' ? 'Vertical Bar Chart' : 'Horizontal Bar Chart'}</span>
        {active ? (
          <span className="rounded-full px-2.5 py-0.5 font-mono font-semibold text-white" style={{ background: active.color || primaryColor }}>
            {active.label}: {active.value} ({Math.round((active.value / max) * 100)}%)
          </span>
        ) : (
          <span className="text-slate-400">Hover or focus a bar</span>
        )}
      </div>

      {orientation === 'vertical' ? (
        <div className="relative pt-4">
          {showGrid && (
            <div className="pointer-events-none absolute inset-x-0 bottom-7 top-4 flex flex-col justify-between">
              {[1, 0.75, 0.5, 0.25, 0].map((t) => (
                <div key={t} className="border-t border-slate-100 text-[10px] text-slate-400">
                  <span className="-mt-4 inline-block w-7 text-right">{Math.round(max * t)}</span>
                </div>
              ))}
            </div>
          )}
          <div className={\`relative flex h-52 items-end justify-around gap-3 \${showGrid ? 'pl-9' : ''}\`}>
            {data.map((d, idx) => {
              const color = d.color || (idx % 2 === 0 ? primaryColor : secondaryColor);
              const pct = Math.min(100, (d.value / max) * 100) * eased;
              return (
                <button key={idx} type="button" onMouseEnter={() => setHovered(idx)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(idx)} onBlur={() => setHovered(null)} className="flex h-full flex-1 cursor-pointer flex-col items-center justify-end">
                  {showValues && <span className="mb-1 font-mono text-[11px] font-semibold text-slate-500">{Math.round(d.value * eased)}</span>}
                  <div className="w-full max-w-[44px] rounded-t-lg" style={{ height: \`\${Math.max(2, pct)}%\`, background: \`linear-gradient(180deg, \${color}, \${secondaryColor})\`, opacity: hovered === null || hovered === idx ? 1 : 0.45 }} />
                  {showLabels && <span className="mt-2 text-[11px] font-medium text-slate-500">{d.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((d, idx) => {
            const color = d.color || (idx % 2 === 0 ? primaryColor : secondaryColor);
            const pct = Math.min(100, (d.value / max) * 100) * eased;
            return (
              <button key={idx} type="button" onMouseEnter={() => setHovered(idx)} onMouseLeave={() => setHovered(null)} className="flex w-full cursor-pointer flex-col gap-1 text-left">
                <div className="flex justify-between text-xs">
                  {showLabels && <span className="font-medium text-slate-700">{d.label}</span>}
                  {showValues && <span className="font-mono font-semibold" style={{ color }}>{Math.round(d.value * eased)}</span>}
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: \`\${pct}%\`, background: \`linear-gradient(90deg, \${color}, \${secondaryColor})\`, opacity: hovered === null || hovered === idx ? 1 : 0.45 }} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex justify-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'InteractiveBarChart.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Interactive Bar Chart — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .card { width: min(94vw, 600px); background: #fff; border: 1px solid #e2e5ec; border-radius: 16px; padding: 24px; box-shadow: 0 4px 16px rgba(15,17,21,0.05); }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; margin-bottom: 16px; min-height: 24px; }
    .tip { padding: 2px 10px; border-radius: 9999px; color: #fff; font-family: ui-monospace, monospace; font-weight: 600; background: ${primaryColor}; }
    .v-chart { display: flex; align-items: flex-end; justify-content: space-around; height: 210px; gap: 10px; padding-top: 12px; border-bottom: 1px solid #ebedf2; }
    .v-col { flex: 1; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; cursor: pointer; }
    .v-bar { width: 100%; max-width: 44px; border-radius: 8px 8px 0 0; transition: opacity 150ms; }
    .v-val { font-family: ui-monospace, monospace; font-size: 11px; color: #5f6675; margin-bottom: 4px; }
    .v-lbl { font-size: 11px; color: #5f6675; margin-top: 6px; }
    .h-row { margin-bottom: 12px; cursor: pointer; }
    .h-meta { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px; }
    .h-track { width: 100%; height: 14px; background: #f0f2f6; border-radius: 9999px; overflow: hidden; }
    .h-fill { height: 100%; border-radius: 9999px; }
    .controls { margin-top: 18px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card">
    <div class="top"><strong>Interactive Bar Chart</strong><span id="tooltip">Hover a bar</span></div>
    <div id="chartRoot"></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const DATA = ${JSON.stringify(data)};
    const CONFIG = { orientation: '${orientation}', maxValue: Math.max(1, ${maxValue}), durationMs: ${durationMs}, easing: '${easing}', primary: '${primaryColor}', secondary: '${secondaryColor}', showValues: ${showValues}, showLabels: ${showLabels} };
    ${EASING_JS}
    const root = document.getElementById('chartRoot');
    const tip = document.getElementById('tooltip');
    const toggleBtn = document.getElementById('toggleBtn');
    const items = [];
    if (CONFIG.orientation === 'vertical') {
      const box = document.createElement('div'); box.className = 'v-chart';
      DATA.forEach((d, i) => {
        const c = d.color || (i % 2 === 0 ? CONFIG.primary : CONFIG.secondary);
        const col = document.createElement('div'); col.className = 'v-col';
        const val = document.createElement('span'); val.className = 'v-val';
        const bar = document.createElement('div'); bar.className = 'v-bar'; bar.style.background = 'linear-gradient(180deg,' + c + ',' + CONFIG.secondary + ')';
        const lbl = document.createElement('span'); lbl.className = 'v-lbl'; lbl.textContent = d.label;
        if (CONFIG.showValues) col.appendChild(val);
        col.appendChild(bar);
        if (CONFIG.showLabels) col.appendChild(lbl);
        col.addEventListener('mouseenter', () => { tip.className = 'tip'; tip.textContent = d.label + ': ' + d.value; });
        col.addEventListener('mouseleave', () => { tip.className = ''; tip.textContent = 'Hover a bar'; });
        box.appendChild(col); items.push({ bar, val, d });
      });
      root.appendChild(box);
    } else {
      DATA.forEach((d, i) => {
        const c = d.color || (i % 2 === 0 ? CONFIG.primary : CONFIG.secondary);
        const row = document.createElement('div'); row.className = 'h-row';
        const meta = document.createElement('div'); meta.className = 'h-meta';
        const lbl = document.createElement('span'); lbl.textContent = d.label;
        const val = document.createElement('span'); val.style.color = c; val.style.fontWeight = '700';
        if (CONFIG.showLabels) meta.appendChild(lbl);
        if (CONFIG.showValues) meta.appendChild(val);
        const track = document.createElement('div'); track.className = 'h-track';
        const fill = document.createElement('div'); fill.className = 'h-fill'; fill.style.background = 'linear-gradient(90deg,' + c + ',' + CONFIG.secondary + ')';
        track.appendChild(fill); row.appendChild(meta); row.appendChild(track);
        row.addEventListener('mouseenter', () => { tip.className = 'tip'; tip.textContent = d.label + ': ' + d.value; });
        row.addEventListener('mouseleave', () => { tip.className = ''; tip.textContent = 'Hover a bar'; });
        root.appendChild(row); items.push({ bar: fill, val, d });
      });
    }
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const eased = applyEasing(p, CONFIG.easing);
      items.forEach((it) => {
        const pct = Math.min(100, (it.d.value / CONFIG.maxValue) * 100) * eased;
        if (CONFIG.orientation === 'vertical') it.bar.style.height = Math.max(2, pct) + '%';
        else it.bar.style.width = pct + '%';
        it.val.textContent = Math.round(it.d.value * eased);
      });
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - start) / Math.max(100, CONFIG.durationMs)); render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn(); raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => { if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); } else startFrom(progress >= 1 ? 0 : progress); });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'interactive-bar-chart.html', language: 'html' };
}

function genAnimatedDataCards(format: CodeFormat, s: CustomizationState) {
  const cards = s.cardItems ?? DEFAULT_CARDS;
  const columns = s.columns ?? 2;
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const strokeWidth = s.strokeWidth ?? 2;
  const showAreaFill = s.showAreaFill ?? true;
  const showPoints = s.showPoints ?? true;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

export interface DataCardItem { title: string; value: number; prefix?: string; suffix?: string; delta: string; positive: boolean; series: number[]; }
const DEFAULT_CARDS: DataCardItem[] = ${JSON.stringify(cards, null, 2)};

function makePath(series: number[], w = 160, h = 44, pad = 4) {
  const min = Math.min(...series), max = Math.max(...series), range = Math.max(1, max - min);
  const pts = series.map((v, i) => ({ x: pad + (i / (series.length - 1)) * (w - pad * 2), y: h - pad - ((v - min) / range) * (h - pad * 2) }));
  const line = pts.map((p, i) => \`\${i === 0 ? 'M' : 'L'} \${p.x.toFixed(1)} \${p.y.toFixed(1)}\`).join(' ');
  const area = \`\${line} L \${pts[pts.length - 1].x.toFixed(1)} \${h} L \${pts[0].x.toFixed(1)} \${h} Z\`;
  return { line, area, pts };
}

export function AnimatedDataCards({
  cards = DEFAULT_CARDS,
  columns = ${columns},
  durationMs = ${durationMs},
  easing = '${easing}' as EasingPreset,
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  strokeWidth = ${strokeWidth},
  showAreaFill = ${showAreaFill},
  showPoints = ${showPoints},
}) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next; setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [durationMs]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = 1; setProgress(1); setState('completed'); return; }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [durationMs, easing, startFrom, stop]);

  const eased = applyEasing(progress, easing);
  const gridCls = columns === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className={\`grid gap-4 \${gridCls}\`}>
        {cards.map((card, idx) => {
          const accent = idx % 2 === 0 ? primaryColor : secondaryColor;
          const { line, area, pts } = makePath(card.series);
          return (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{card.title}</span>
                <span className={\`rounded-full px-2 py-0.5 text-[10px] font-semibold \${card.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}\`}>{card.delta}</span>
              </div>
              <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900">
                {card.prefix}{Math.round(card.value * eased).toLocaleString('en-US')}{card.suffix}
              </div>
              <svg viewBox="0 0 160 44" className="mt-4 h-11 w-full" fill="none">
                {showAreaFill && <path d={area} fill={accent} fillOpacity={0.12 * eased} />}
                <path d={line} stroke={accent} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" strokeDashoffset={(1 - eased) * 100} />
                {showPoints && eased > 0.85 && pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 3.5 : 2} fill={accent} />)}
              </svg>
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'AnimatedDataCards.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Animated Data Cards — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .wrap { width: min(94vw, 680px); }
    .grid { display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 16px; }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #fff; border: 1px solid #e2e5ec; border-radius: 16px; padding: 20px; box-shadow: 0 2px 10px rgba(15,17,21,0.04); }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #5f6675; }
    .pill { padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 600; background: #ecfdf3; color: #059669; }
    .val { margin-top: 8px; font-size: 26px; font-weight: 700; color: #0f1115; font-variant-numeric: tabular-nums; }
    svg { width: 100%; height: 44px; margin-top: 14px; display: block; }
    .controls { margin-top: 18px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="grid" id="cardsGrid"></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const CARDS = ${JSON.stringify(cards)};
    const CONFIG = { durationMs: ${durationMs}, easing: '${easing}', primary: '${primaryColor}', secondary: '${secondaryColor}', strokeWidth: ${strokeWidth}, showAreaFill: ${showAreaFill} };
    ${EASING_JS}
    const grid = document.getElementById('cardsGrid');
    const toggleBtn = document.getElementById('toggleBtn');
    function pathFor(series) {
      const min = Math.min(...series), max = Math.max(...series), range = Math.max(1, max - min);
      const pts = series.map((v, i) => ({ x: 4 + (i / (series.length - 1)) * 152, y: 40 - ((v - min) / range) * 36 }));
      const line = pts.map((p, i) => (i === 0 ? 'M ' : 'L ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
      return { line, area: line + ' L ' + pts[pts.length - 1].x.toFixed(1) + ' 44 L ' + pts[0].x.toFixed(1) + ' 44 Z' };
    }
    const refs = CARDS.map((card, i) => {
      const accent = i % 2 === 0 ? CONFIG.primary : CONFIG.secondary;
      const paths = pathFor(card.series);
      const el = document.createElement('div'); el.className = 'card';
      const top = document.createElement('div'); top.className = 'top';
      const titleSpan = document.createElement('span'); titleSpan.textContent = String(card.title || '');
      const pillSpan = document.createElement('span'); pillSpan.className = 'pill'; pillSpan.textContent = String(card.delta || '');
      top.appendChild(titleSpan); top.appendChild(pillSpan);
      const valDiv = document.createElement('div'); valDiv.className = 'val'; valDiv.textContent = '0';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 160 44'); svg.setAttribute('fill', 'none');
      let area = null;
      if (CONFIG.showAreaFill) {
        area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        area.setAttribute('d', paths.area); area.setAttribute('fill', accent); area.setAttribute('fill-opacity', '0');
        svg.appendChild(area);
      }
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', paths.line); line.setAttribute('stroke', accent);
      line.setAttribute('stroke-width', String(CONFIG.strokeWidth));
      line.setAttribute('stroke-linecap', 'round'); line.setAttribute('stroke-linejoin', 'round');
      line.setAttribute('pathLength', '100'); line.setAttribute('stroke-dasharray', '100'); line.setAttribute('stroke-dashoffset', '100');
      svg.appendChild(line);
      el.appendChild(top); el.appendChild(valDiv); el.appendChild(svg);
      grid.appendChild(el);
      return { card, val: valDiv, line, area };
    });
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const eased = applyEasing(p, CONFIG.easing);
      refs.forEach((r) => {
        r.val.textContent = (r.card.prefix || '') + Math.round(r.card.value * eased).toLocaleString('en-US') + (r.card.suffix || '');
        r.line.setAttribute('stroke-dashoffset', ((1 - eased) * 100).toFixed(2));
        if (r.area) r.area.setAttribute('fill-opacity', (0.12 * eased).toFixed(3));
      });
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - start) / Math.max(100, CONFIG.durationMs)); render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn(); raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => { if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); } else startFrom(progress >= 1 ? 0 : progress); });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'animated-data-cards.html', language: 'html' };
}

function genProgressRingAnimation(format: CodeFormat, s: CustomizationState) {
  const rings = s.ringData ?? DEFAULT_RINGS;
  const componentSize = s.componentSize ?? 200;
  const strokeWidth = s.strokeWidth ?? 12;
  const strokeCap = s.strokeCap ?? 'round';
  const trackColor = s.trackColor ?? '#e2e5ec';
  const durationMs = s.speedMs;
  const staggerMs = s.staggerMs ?? 140;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const showLabels = s.showLabels ?? true;
  const centerText = s.centerText ?? 'Avg Goal';

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS}

export interface RingDatum { label: string; value: number; color: string; }
const DEFAULT_RINGS: RingDatum[] = ${JSON.stringify(rings, null, 2)};

export function ProgressRingAnimation({
  rings = DEFAULT_RINGS,
  size = ${componentSize},
  strokeWidth = ${strokeWidth},
  strokeCap = '${strokeCap}' as 'round' | 'butt',
  trackColor = '${trackColor}',
  durationMs = ${durationMs},
  staggerMs = ${staggerMs},
  easing = '${easing}' as EasingPreset,
  showLabels = ${showLabels},
  centerText = '${escJs(centerText)}',
}) {
  const [active, setActive] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>('playing');
  const total = durationMs + Math.max(0, rings.length - 1) * staggerMs;
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => { if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } }, []);
  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * total;
    const next = Math.min(1, (now - startRef.current) / total);
    pausedRef.current = next; setProgress(next);
    if (next < 1) rafRef.current = requestAnimationFrame(tick);
    else { rafRef.current = null; startRef.current = null; setState('completed'); }
  }, [total]);

  const startFrom = useCallback((p: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = 1; setProgress(1); setState('completed'); return; }
    pausedRef.current = p; startRef.current = null; setProgress(p); setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => { startFrom(0); return stop; }, [startFrom, stop]);

  const center = size / 2;
  const gap = 5;
  const elapsed = progress * total;
  const avg = Math.round(rings.reduce((sum, r) => sum + r.value, 0) / Math.max(1, rings.length));

  return (
    <div className="inline-flex flex-col items-center gap-5">
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`} className="-rotate-90 block">
            {rings.map((ring, idx) => {
              const r = Math.max(16, center - strokeWidth / 2 - 4 - idx * (strokeWidth + gap));
              const c = 2 * Math.PI * r;
              const localRaw = Math.max(0, Math.min(1, (elapsed - idx * staggerMs) / Math.max(100, durationMs)));
              const eased = applyEasing(localRaw, easing);
              const offset = c * (1 - (ring.value / 100) * eased);
              return (
                <g key={idx} style={{ opacity: active !== null && active !== idx ? 0.3 : 1 }}>
                  <circle cx={center} cy={center} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
                  <circle cx={center} cy={center} r={r} fill="none" stroke={ring.color} strokeWidth={strokeWidth} strokeLinecap={strokeCap} strokeDasharray={c} strokeDashoffset={offset} onMouseEnter={() => setActive(idx)} onMouseLeave={() => setActive(null)} className="cursor-pointer" />
                </g>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tabular-nums">{active !== null ? \`\${rings[active].value}%\` : \`\${Math.round(avg * progress)}%\`}</span>
            <span className="text-[10px] text-slate-500">{active !== null ? rings[active].label : centerText}</span>
          </div>
        </div>
        {showLabels && (
          <ul className="space-y-2">
            {rings.map((ring, idx) => (
              <li key={idx}>
                <button type="button" onMouseEnter={() => setActive(idx)} onMouseLeave={() => setActive(null)} className="flex w-40 items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ring.color }} />{ring.label}</span>
                  <span className="font-mono font-bold" style={{ color: ring.color }}>{ring.value}%</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: rings[0]?.color || '#6d4aff' }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'ProgressRingAnimation.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Progress Ring Animation — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .layout { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 28px; }
    .ring-box { position: relative; width: ${componentSize}px; height: ${componentSize}px; }
    svg { transform: rotate(-90deg); display: block; }
    .center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
    .center strong { font-size: 24px; font-variant-numeric: tabular-nums; color: #0f1115; }
    .center span { font-size: 11px; color: #5f6675; margin-top: 2px; }
    .legend { display: flex; flex-direction: column; gap: 8px; }
    .leg-item { display: flex; justify-content: space-between; width: 168px; padding: 8px 12px; border-radius: 10px; background: #fff; border: 1px solid #e2e5ec; font-size: 12px; }
    .dot { width: 10px; height: 10px; border-radius: 9999px; display: inline-block; margin-right: 8px; }
    .controls { margin-top: 22px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: ${rings[0]?.color || '#6d4aff'}; }
  </style>
</head>
<body>
  <div>
    <div class="layout">
      <div class="ring-box">
        <svg id="svg" width="${componentSize}" height="${componentSize}" viewBox="0 0 ${componentSize} ${componentSize}"></svg>
        <div class="center"><strong id="centerPct">0%</strong><span>${escHtml(centerText)}</span></div>
      </div>
      ${showLabels ? '<div class="legend" id="legend"></div>' : ''}
    </div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const RINGS = ${JSON.stringify(rings)};
    const CONFIG = { size: ${componentSize}, strokeWidth: ${strokeWidth}, cap: '${strokeCap}', track: '${trackColor}', durationMs: ${durationMs}, staggerMs: ${staggerMs}, easing: '${easing}' };
    const total = CONFIG.durationMs + Math.max(0, RINGS.length - 1) * CONFIG.staggerMs;
    const center = CONFIG.size / 2;
    const avg = Math.round(RINGS.reduce((a, b) => a + b.value, 0) / Math.max(1, RINGS.length));
    ${EASING_JS}
    const svg = document.getElementById('svg');
    const centerPct = document.getElementById('centerPct');
    const legend = document.getElementById('legend');
    const toggleBtn = document.getElementById('toggleBtn');
    const NS = 'http://www.w3.org/2000/svg';
    const arcs = RINGS.map((ring, idx) => {
      const r = Math.max(16, center - CONFIG.strokeWidth / 2 - 4 - idx * (CONFIG.strokeWidth + 5));
      const c = 2 * Math.PI * r;
      const bg = document.createElementNS(NS, 'circle');
      bg.setAttribute('cx', center); bg.setAttribute('cy', center); bg.setAttribute('r', r);
      bg.setAttribute('fill', 'none'); bg.setAttribute('stroke', CONFIG.track); bg.setAttribute('stroke-width', CONFIG.strokeWidth);
      const fg = document.createElementNS(NS, 'circle');
      fg.setAttribute('cx', center); fg.setAttribute('cy', center); fg.setAttribute('r', r);
      fg.setAttribute('fill', 'none'); fg.setAttribute('stroke', ring.color); fg.setAttribute('stroke-width', CONFIG.strokeWidth);
      fg.setAttribute('stroke-linecap', CONFIG.cap); fg.setAttribute('stroke-dasharray', c.toFixed(2)); fg.setAttribute('stroke-dashoffset', c.toFixed(2));
      svg.appendChild(bg); svg.appendChild(fg);
      if (legend) {
        const li = document.createElement('div'); li.className = 'leg-item';
        const left = document.createElement('span');
        const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = ring.color;
        left.appendChild(dot); left.appendChild(document.createTextNode(String(ring.label || '')));
        const strong = document.createElement('strong'); strong.style.color = ring.color; strong.textContent = String(ring.value) + '%';
        li.appendChild(left); li.appendChild(strong);
        legend.appendChild(li);
      }
      return { fg, c, value: ring.value };
    });
    let raf = null, start = null, progress = 0, state = 'idle';
    function render(p) {
      const elapsed = p * total;
      arcs.forEach((a, idx) => {
        const raw = Math.max(0, Math.min(1, (elapsed - idx * CONFIG.staggerMs) / Math.max(100, CONFIG.durationMs)));
        const eased = applyEasing(raw, CONFIG.easing);
        a.fg.setAttribute('stroke-dashoffset', (a.c * (1 - (a.value / 100) * eased)).toFixed(2));
      });
      centerPct.textContent = Math.round(avg * p) + '%';
    }
    function stop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    function syncBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }
    function tick(now) {
      if (start === null) start = now - progress * total;
      progress = Math.min(1, (now - start) / total); render(progress);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else { raf = null; start = null; state = 'completed'; syncBtn(); }
    }
    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { progress = 1; render(1); state = 'completed'; syncBtn(); return; }
      progress = p; start = null; state = 'playing'; render(p); syncBtn(); raf = requestAnimationFrame(tick);
    }
    toggleBtn.addEventListener('click', () => { if (state === 'playing') { stop(); start = null; state = 'paused'; syncBtn(); } else startFrom(progress >= 1 ? 0 : progress); });
    document.getElementById('replayBtn').addEventListener('click', () => startFrom(0));
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); progress = 0; start = null; state = 'idle'; render(0); syncBtn(); });
    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'progress-ring-animation.html', language: 'html' };
}

function genLiveUpdatingDataDisplay(format: CodeFormat, s: CustomizationState) {
  const title = s.title ?? 'Live Requests';
  const unitLabel = s.unitLabel ?? 'req/s';
  const baselineValue = s.baselineValue ?? 1248;
  const variance = s.variance ?? 85;
  const intervalMs = s.intervalMs ?? 900;
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const showAreaFill = s.showAreaFill ?? true;
  const showPoints = s.showPoints ?? true;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

const HISTORY_LEN = 18;
const makeInitial = (base: number) =>
  Array.from({ length: HISTORY_LEN }, (_, i) => Math.round(base + Math.sin(i * 0.7) * Math.max(10, base * 0.04)));

export function LiveUpdatingDataDisplay({
  title = '${escJs(title)}',
  unitLabel = '${escJs(unitLabel)}',
  baselineValue = ${baselineValue},
  variance = ${variance},
  intervalMs = ${intervalMs},
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  showAreaFill = ${showAreaFill},
  showPoints = ${showPoints},
}) {
  const [history, setHistory] = useState(() => makeInitial(baselineValue));
  const [delta, setDelta] = useState(0);
  const [playing, setPlaying] = useState(true);
  const timerRef = useRef<number | null>(null);
  const latestRef = useRef(baselineValue);

  const stop = useCallback(() => { if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; } }, []);
  const start = useCallback(() => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPlaying(false); return; }
    setPlaying(true);
    timerRef.current = window.setInterval(() => {
      const prev = latestRef.current;
      const next = Math.max(0, Math.round(prev + (Math.random() * 2 - 1) * variance + (baselineValue - prev) * 0.25));
      latestRef.current = next;
      setDelta(next - prev);
      setHistory((h) => [...h.slice(-(HISTORY_LEN - 1)), next]);
    }, Math.max(250, intervalMs));
  }, [baselineValue, intervalMs, stop, variance]);

  useEffect(() => { latestRef.current = baselineValue; setHistory(makeInitial(baselineValue)); start(); return stop; }, [baselineValue, start, stop]);

  const current = history[history.length - 1] ?? baselineValue;
  const min = Math.min(...history), max = Math.max(...history), range = Math.max(1, max - min);
  const pts = history.map((v, i) => ({ x: 4 + (i / (history.length - 1)) * 312, y: 70 - ((v - min) / range) * 62 }));
  const line = pts.map((p, i) => \`\${i === 0 ? 'M' : 'L'} \${p.x.toFixed(1)} \${p.y.toFixed(1)}\`).join(' ');
  const area = \`\${line} L \${pts[pts.length - 1].x.toFixed(1)} 76 L \${pts[0].x.toFixed(1)} 76 Z\`;

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
        <span className="flex items-center gap-2"><span className={\`h-2 w-2 rounded-full \${playing ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}\`} />{title}</span>
        <span className={\`rounded-full px-2 py-0.5 font-mono \${delta >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}\`}>{delta >= 0 ? '+' : ''}{delta}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-mono text-4xl font-bold tabular-nums text-slate-900">{current.toLocaleString('en-US')}</span>
        <span className="text-sm font-medium" style={{ color: secondaryColor }}>{unitLabel}</span>
      </div>
      <svg viewBox="0 0 320 76" className="mt-5 h-[76px] w-full" fill="none">
        {showAreaFill && <path d={area} fill={primaryColor} fillOpacity={0.12} />}
        <path d={line} stroke={primaryColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {showPoints && <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={4} fill={secondaryColor} />}
      </svg>
      <div className="mt-4 flex justify-center gap-2">
        <button type="button" onClick={() => (playing ? (stop(), setPlaying(false)) : start())} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
          {playing ? 'Pause Stream' : 'Resume Stream'}
        </button>
        <button type="button" onClick={() => { stop(); latestRef.current = baselineValue; setHistory(makeInitial(baselineValue)); setDelta(0); setPlaying(false); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'LiveUpdatingDataDisplay.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Live Updating Data Display — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; padding: 20px; }
    .card { width: min(94vw, 440px); background: #fff; border: 1px solid #e2e5ec; border-radius: 16px; padding: 24px; box-shadow: 0 4px 18px rgba(15,17,21,0.06); }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 600; color: #5f6675; text-transform: uppercase; letter-spacing: 0.04em; }
    .dot { width: 8px; height: 8px; border-radius: 9999px; background: #10b981; display: inline-block; margin-right: 8px; }
    .delta { padding: 2px 8px; border-radius: 9999px; font-family: ui-monospace, monospace; background: #ecfdf3; color: #059669; }
    .delta.neg { background: #fef2f2; color: #ef4444; }
    .val-row { margin-top: 12px; display: flex; align-items: baseline; gap: 8px; }
    .val { font-family: ui-monospace, monospace; font-size: 38px; font-weight: 700; color: #0f1115; font-variant-numeric: tabular-nums; }
    .unit { font-size: 14px; color: ${secondaryColor}; font-weight: 500; }
    svg { width: 100%; height: 76px; margin-top: 18px; display: block; }
    .controls { margin-top: 18px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card">
    <div class="top"><span><span class="dot" id="statusDot"></span>${escHtml(title)}</span><span class="delta" id="deltaPill">+0</span></div>
    <div class="val-row"><span class="val" id="liveVal">0</span><span class="unit">${escHtml(unitLabel)}</span></div>
    <svg viewBox="0 0 320 76" fill="none">
      ${showAreaFill ? `<path id="areaPath" fill="${primaryColor}" fill-opacity="0.12" />` : ''}
      <path id="linePath" stroke="${primaryColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      ${showPoints ? `<circle id="endDot" r="4" fill="${secondaryColor}" />` : ''}
    </svg>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <script>
    const CONFIG = { base: ${baselineValue}, variance: ${variance}, intervalMs: Math.max(250, ${intervalMs}) };
    const makeInit = () => Array.from({ length: 18 }, (_, i) => Math.round(CONFIG.base + Math.sin(i * 0.7) * Math.max(10, CONFIG.base * 0.04)));
    let history = makeInit(), latest = CONFIG.base, delta = 0, timer = null, playing = false;
    const valEl = document.getElementById('liveVal'), deltaEl = document.getElementById('deltaPill'), dotEl = document.getElementById('statusDot');
    const lineEl = document.getElementById('linePath'), areaEl = document.getElementById('areaPath'), endDot = document.getElementById('endDot'), toggleBtn = document.getElementById('toggleBtn');
    function render() {
      const cur = history[history.length - 1];
      const min = Math.min(...history), max = Math.max(...history), range = Math.max(1, max - min);
      const pts = history.map((v, i) => ({ x: 4 + (i / (history.length - 1)) * 312, y: 70 - ((v - min) / range) * 62 }));
      const line = pts.map((p, i) => (i === 0 ? 'M ' : 'L ') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
      lineEl.setAttribute('d', line);
      if (areaEl) areaEl.setAttribute('d', line + ' L ' + pts[pts.length - 1].x.toFixed(1) + ' 76 L ' + pts[0].x.toFixed(1) + ' 76 Z');
      if (endDot) { endDot.setAttribute('cx', pts[pts.length - 1].x.toFixed(1)); endDot.setAttribute('cy', pts[pts.length - 1].y.toFixed(1)); }
      valEl.textContent = cur.toLocaleString('en-US');
      deltaEl.textContent = (delta >= 0 ? '+' : '') + delta;
      deltaEl.className = 'delta' + (delta < 0 ? ' neg' : '');
      dotEl.style.background = playing ? '#10b981' : '#808796';
      toggleBtn.textContent = playing ? 'Pause' : 'Resume';
    }
    function stop() { if (timer !== null) { clearInterval(timer); timer = null; } playing = false; render(); }
    function start() {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      playing = true; render();
      timer = setInterval(() => {
        const prev = latest;
        const next = Math.max(0, Math.round(prev + (Math.random() * 2 - 1) * CONFIG.variance + (CONFIG.base - prev) * 0.25));
        latest = next; delta = next - prev;
        history = history.slice(1).concat(next);
        render();
      }, CONFIG.intervalMs);
    }
    toggleBtn.addEventListener('click', () => (playing ? stop() : start()));
    document.getElementById('replayBtn').addEventListener('click', () => { history = makeInit(); latest = CONFIG.base; delta = 0; start(); });
    document.getElementById('resetBtn').addEventListener('click', () => { stop(); history = makeInit(); latest = CONFIG.base; delta = 0; render(); });
    render(); start();
  </script>
</body>
</html>
`;
  return { code, filename: 'live-updating-data-display.html', language: 'html' };
}

export function generateInteractiveDataCodePart2(
  item: ComponentItem,
  format: CodeFormat,
  settings: CustomizationState
): { code: string; filename: string; language: string } | null {
  switch (item.slug) {
    case 'animated-statistics':
      return genAnimatedStatistics(format, settings);
    case 'number-ticker':
      return genNumberTicker(format, settings);
    case 'data-reveal-animation':
      return genDataRevealAnimation(format, settings);
    case 'interactive-bar-chart':
      return genInteractiveBarChart(format, settings);
    case 'animated-data-cards':
      return genAnimatedDataCards(format, settings);
    case 'progress-ring-animation':
      return genProgressRingAnimation(format, settings);
    case 'live-updating-data-display':
      return genLiveUpdatingDataDisplay(format, settings);
    default:
      return null;
  }
}
