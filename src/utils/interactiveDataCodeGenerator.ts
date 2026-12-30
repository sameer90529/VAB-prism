import type {
  CodeFormat,
  ComponentItem,
  CustomizationState,
  EasingPreset,
} from '../types/component';
import { generateInteractiveDataCodePart2 } from './interactiveDataCodeGeneratorPart2';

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

const EASING_JS_MAP = `function applyEasing(t, preset) {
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

const EASING_TS_MAP = `export type EasingPreset =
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

function generateAnimatedNumberCounter(
  format: CodeFormat,
  s: CustomizationState
) {
  const startValue = s.startValue ?? 0;
  const targetValue = s.targetValue ?? 10000;
  const decimals = s.decimals ?? 0;
  const useGrouping = s.useGrouping ?? true;
  const prefix = s.prefix ?? '';
  const suffix = s.suffix ?? '';
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const backgroundColor = s.backgroundColor || '#ffffff';
  const fontSize = s.fontSize ?? 48;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS_MAP}

export interface AnimatedNumberCounterProps {
  startValue?: number;
  targetValue?: number;
  decimals?: number;
  useGrouping?: boolean;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  easing?: EasingPreset;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  autoPlay?: boolean;
}

export function AnimatedNumberCounter({
  startValue = ${startValue},
  targetValue = ${targetValue},
  decimals = ${decimals},
  useGrouping = ${useGrouping},
  prefix = '${escJs(prefix)}',
  suffix = '${escJs(suffix)}',
  durationMs = ${durationMs},
  easing = '${easing}',
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  backgroundColor = '${backgroundColor}',
  fontSize = ${fontSize},
  autoPlay = true,
}: AnimatedNumberCounterProps) {
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>(
    autoPlay ? 'playing' : 'idle'
  );
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedProgressRef = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      if (startRef.current === null) {
        startRef.current = now - pausedProgressRef.current * durationMs;
      }
      const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
      pausedProgressRef.current = next;
      setProgress(next);
      if (next < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        startRef.current = null;
        setState('completed');
      }
    },
    [durationMs]
  );

  const startFrom = useCallback(
    (from: number) => {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pausedProgressRef.current = 1;
        setProgress(1);
        setState('completed');
        return;
      }
      pausedProgressRef.current = from;
      startRef.current = null;
      setProgress(from);
      setState('playing');
      rafRef.current = requestAnimationFrame(tick);
    },
    [stop, tick]
  );

  const play = () => startFrom(pausedProgressRef.current >= 1 ? 0 : pausedProgressRef.current);
  const pause = () => {
    stop();
    startRef.current = null;
    setState((prev) => (prev === 'playing' ? 'paused' : prev));
  };
  const replay = () => startFrom(0);
  const reset = () => {
    stop();
    pausedProgressRef.current = 0;
    startRef.current = null;
    setProgress(0);
    setState('idle');
  };

  useEffect(() => {
    if (autoPlay) startFrom(0);
    return stop;
  }, [autoPlay, startValue, targetValue, durationMs, easing, startFrom, stop]);

  const eased = applyEasing(progress, easing);
  const value = startValue + (targetValue - startValue) * eased;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  }).format(value);

  return (
    <div
      className="inline-flex w-full max-w-md flex-col items-center rounded-2xl border border-slate-200 p-8 text-center shadow-sm"
      style={{ backgroundColor }}
      role="status"
      aria-label={\`\${prefix}\${formatted}\${suffix}\`}
    >
      <div className="flex items-baseline font-bold leading-none tabular-nums" style={{ fontSize }}>
        {prefix && <span className="mr-1 opacity-85" style={{ color: secondaryColor, fontSize: Math.max(16, fontSize * 0.62) }}>{prefix}</span>}
        <span
          style={{
            background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {formatted}
        </span>
        {suffix && <span className="ml-1 opacity-85" style={{ color: secondaryColor, fontSize: Math.max(16, fontSize * 0.54) }}>{suffix}</span>}
      </div>

      <div className="mt-4 h-1 w-36 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full"
          style={{
            width: \`\${(eased * 100).toFixed(2)}%\`,
            background: \`linear-gradient(90deg, \${primaryColor}, \${secondaryColor})\`,
          }}
        />
      </div>

      <div className="mt-5 flex items-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={pause} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Pause</button>
        ) : (
          <button type="button" onClick={play} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={replay} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Replay</button>
        <button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'AnimatedNumberCounter.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Animated Number Counter — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #f6f7fb;
      font-family: Inter, system-ui, -apple-system, sans-serif;
    }
    .card {
      width: min(92vw, 420px);
      padding: 36px 28px;
      border-radius: 16px;
      background: ${backgroundColor};
      border: 1px solid #e2e5ec;
      box-shadow: 0 4px 18px rgba(15, 17, 21, 0.06);
      text-align: center;
    }
    .value-row {
      display: inline-flex;
      align-items: baseline;
      font-size: ${fontSize}px;
      font-weight: 700;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .prefix { color: ${secondaryColor}; font-size: ${Math.max(16, Math.round(fontSize * 0.62))}px; margin-right: 4px; opacity: 0.85; }
    .suffix { color: ${secondaryColor}; font-size: ${Math.max(16, Math.round(fontSize * 0.54))}px; margin-left: 4px; opacity: 0.85; }
    .number {
      background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .track {
      width: 144px;
      height: 4px;
      margin: 18px auto 0;
      border-radius: 9999px;
      background: #ebedf2;
      overflow: hidden;
    }
    .fill {
      height: 100%;
      width: 0%;
      border-radius: 9999px;
      background: linear-gradient(90deg, ${primaryColor}, ${secondaryColor});
    }
    .controls {
      margin-top: 22px;
      display: flex;
      justify-content: center;
      gap: 8px;
    }
    button {
      cursor: pointer;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      border: 1px solid #e2e5ec;
      background: #ffffff;
      color: #374151;
    }
    button.primary {
      border: none;
      color: #ffffff;
      background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
    }
  </style>
</head>
<body>
  <div class="card" role="status" aria-live="off">
    <div class="value-row">
      ${prefix ? `<span class="prefix">${escHtml(prefix)}</span>` : ''}
      <span class="number" id="counterValue">0</span>
      ${suffix ? `<span class="suffix">${escHtml(suffix)}</span>` : ''}
    </div>
    <div class="track"><div class="fill" id="progressFill"></div></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>

  <script>
    const CONFIG = {
      startValue: ${startValue},
      targetValue: ${targetValue},
      decimals: ${decimals},
      useGrouping: ${useGrouping},
      durationMs: ${durationMs},
      easing: '${easing}'
    };

    ${EASING_JS_MAP}

    const numEl = document.getElementById('counterValue');
    const fillEl = document.getElementById('progressFill');
    const toggleBtn = document.getElementById('toggleBtn');
    const replayBtn = document.getElementById('replayBtn');
    const resetBtn = document.getElementById('resetBtn');

    const formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: CONFIG.decimals,
      maximumFractionDigits: CONFIG.decimals,
      useGrouping: CONFIG.useGrouping
    });

    let rafId = null;
    let startTime = null;
    let progress = 0;
    let state = 'idle';

    function render(p) {
      const eased = applyEasing(p, CONFIG.easing);
      const val = CONFIG.startValue + (CONFIG.targetValue - CONFIG.startValue) * eased;
      numEl.textContent = formatter.format(val);
      fillEl.style.width = (eased * 100).toFixed(2) + '%';
    }

    function updateToggleLabel() {
      toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play');
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick(now) {
      if (startTime === null) startTime = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - startTime) / Math.max(100, CONFIG.durationMs));
      render(progress);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        startTime = null;
        state = 'completed';
        updateToggleLabel();
      }
    }

    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        progress = 1;
        render(1);
        state = 'completed';
        updateToggleLabel();
        return;
      }
      progress = p;
      startTime = null;
      state = 'playing';
      render(progress);
      updateToggleLabel();
      rafId = requestAnimationFrame(tick);
    }

    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') {
        stop();
        startTime = null;
        state = 'paused';
        updateToggleLabel();
      } else {
        startFrom(progress >= 1 ? 0 : progress);
      }
    });

    replayBtn.addEventListener('click', () => startFrom(0));
    resetBtn.addEventListener('click', () => {
      stop();
      progress = 0;
      startTime = null;
      state = 'idle';
      render(0);
      updateToggleLabel();
    });

    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'animated-number-counter.html', language: 'html' };
}

function generateCountingNumberAnimation(
  format: CodeFormat,
  s: CustomizationState
) {
  const startValue = s.startValue ?? 0;
  const targetValue = s.targetValue ?? 500;
  const step = s.step ?? 25;
  const intervalMs = s.intervalMs ?? 90;
  const direction = s.direction ?? 'up';
  const decimals = s.decimals ?? 0;
  const useGrouping = s.useGrouping ?? true;
  const prefix = s.prefix ?? '';
  const suffix = s.suffix ?? '';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const backgroundColor = s.backgroundColor || '#ffffff';
  const fontSize = s.fontSize ?? 36;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface CountingNumberAnimationProps {
  startValue?: number;
  targetValue?: number;
  step?: number;
  intervalMs?: number;
  direction?: 'up' | 'down';
  decimals?: number;
  useGrouping?: boolean;
  prefix?: string;
  suffix?: string;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  autoPlay?: boolean;
}

export function CountingNumberAnimation({
  startValue = ${startValue},
  targetValue = ${targetValue},
  step = ${step},
  intervalMs = ${intervalMs},
  direction = '${direction}',
  decimals = ${decimals},
  useGrouping = ${useGrouping},
  prefix = '${escJs(prefix)}',
  suffix = '${escJs(suffix)}',
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  backgroundColor = '${backgroundColor}',
  fontSize = ${fontSize},
  autoPlay = true,
}: CountingNumberAnimationProps) {
  const low = Math.min(startValue, targetValue);
  const high = Math.max(startValue, targetValue);
  const from = direction === 'down' ? high : low;
  const to = direction === 'down' ? low : high;
  const safeStep = Math.max(0.01, Math.abs(step));
  const safeInterval = Math.max(20, Math.round(intervalMs));

  const [value, setValue] = useState(from);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>(
    autoPlay ? 'playing' : 'idle'
  );
  const timerRef = useRef<number | null>(null);
  const currentRef = useRef(from);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const run = useCallback(() => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      currentRef.current = to;
      setValue(to);
      setState('completed');
      return;
    }
    setState('playing');
    const sign = direction === 'down' ? -1 : 1;
    timerRef.current = window.setInterval(() => {
      const next = currentRef.current + sign * safeStep;
      const done = direction === 'down' ? next <= to : next >= to;
      const clamped = done ? to : Number(next.toFixed(4));
      currentRef.current = clamped;
      setValue(clamped);
      if (done) {
        stop();
        setState('completed');
      }
    }, safeInterval);
  }, [direction, safeInterval, safeStep, stop, to]);

  const replay = () => {
    stop();
    currentRef.current = from;
    setValue(from);
    run();
  };

  const pause = () => {
    stop();
    setState((prev) => (prev === 'playing' ? 'paused' : prev));
  };

  const reset = () => {
    stop();
    currentRef.current = from;
    setValue(from);
    setState('idle');
  };

  useEffect(() => {
    currentRef.current = from;
    setValue(from);
    if (autoPlay) run();
    return stop;
  }, [autoPlay, from, run, stop]);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  }).format(value);
  const chars = \`\${prefix}\${formatted}\${suffix}\`.split('');
  const span = Math.abs(to - from);
  const progress = span === 0 ? 1 : Math.min(1, Math.abs(value - from) / span);

  return (
    <div
      className="flex w-full max-w-lg flex-col items-center rounded-2xl border border-slate-200 p-6 shadow-sm"
      style={{ backgroundColor }}
    >
      <div className="mb-4 flex w-full items-center justify-between text-xs font-semibold">
        <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: \`\${primaryColor}18\`, color: primaryColor }}>
          {direction === 'down' ? '↓ Counting Down' : '↑ Counting Up'}
        </span>
        <span className="font-mono text-slate-500">
          {direction === 'down' ? '-' : '+'}{safeStep} / {safeInterval}ms
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5" role="status" aria-label={\`\${prefix}\${formatted}\${suffix}\`}>
        {chars.map((ch, idx) =>
          /\\d/.test(ch) ? (
            <span
              key={idx}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold tabular-nums"
              style={{
                minWidth: Math.max(30, fontSize * 0.78),
                height: Math.max(46, fontSize * 1.32),
                fontSize,
                color: primaryColor,
              }}
            >
              {ch}
            </span>
          ) : (
            <span key={idx} className="self-center px-0.5 font-mono font-semibold" style={{ fontSize: Math.max(18, fontSize * 0.72), color: secondaryColor }}>
              {ch}
            </span>
          )
        )}
      </div>

      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full transition-[width] duration-75"
          style={{ width: \`\${(progress * 100).toFixed(1)}%\`, background: \`linear-gradient(90deg, \${primaryColor}, \${secondaryColor})\` }}
        />
      </div>

      <div className="mt-5 flex items-center gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={pause} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Pause</button>
        ) : (
          <button type="button" onClick={() => (currentRef.current === to ? replay() : run())} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={replay} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Replay</button>
        <button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'CountingNumberAnimation.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Counting Number Animation — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #f6f7fb;
      font-family: Inter, system-ui, -apple-system, sans-serif;
    }
    .panel {
      width: min(92vw, 480px);
      padding: 28px;
      border-radius: 16px;
      background: ${backgroundColor};
      border: 1px solid #e2e5ec;
      box-shadow: 0 4px 18px rgba(15, 17, 21, 0.06);
      text-align: center;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      font-size: 11px;
      font-weight: 600;
    }
    .pill {
      padding: 4px 10px;
      border-radius: 9999px;
      background: ${primaryColor}18;
      color: ${primaryColor};
    }
    .step-meta { font-family: ui-monospace, monospace; color: #5f6675; }
    .tiles {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 6px;
    }
    .tile {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: ${Math.max(30, Math.round(fontSize * 0.78))}px;
      height: ${Math.max(46, Math.round(fontSize * 1.32))}px;
      font-size: ${fontSize}px;
      font-family: ui-monospace, monospace;
      font-weight: 700;
      border-radius: 12px;
      background: #f7f8fa;
      border: 1px solid #e2e5ec;
      color: ${primaryColor};
    }
    .sep {
      align-self: center;
      font-family: ui-monospace, monospace;
      font-weight: 600;
      font-size: ${Math.max(18, Math.round(fontSize * 0.72))}px;
      color: ${secondaryColor};
      padding: 0 2px;
    }
    .bar {
      width: 100%;
      height: 6px;
      margin-top: 22px;
      border-radius: 9999px;
      background: #ebedf2;
      overflow: hidden;
    }
    .fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, ${primaryColor}, ${secondaryColor});
      transition: width 75ms linear;
    }
    .controls {
      margin-top: 20px;
      display: flex;
      justify-content: center;
      gap: 8px;
    }
    button {
      cursor: pointer;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      border: 1px solid #e2e5ec;
      background: #fff;
      color: #374151;
    }
    button.primary {
      border: none;
      color: #fff;
      background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
    }
  </style>
</head>
<body>
  <div class="panel">
    <div class="meta">
      <span class="pill">${direction === 'down' ? '↓ Counting Down' : '↑ Counting Up'}</span>
      <span class="step-meta">${direction === 'down' ? '-' : '+'}${step} / ${intervalMs}ms</span>
    </div>
    <div class="tiles" id="tileContainer" role="status" aria-live="off"></div>
    <div class="bar"><div class="fill" id="barFill"></div></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>

  <script>
    const CONFIG = {
      startValue: ${startValue},
      targetValue: ${targetValue},
      step: Math.max(0.01, Math.abs(${step})),
      intervalMs: Math.max(20, Math.round(${intervalMs})),
      direction: '${direction}',
      decimals: ${decimals},
      useGrouping: ${useGrouping},
      prefix: '${escJs(prefix)}',
      suffix: '${escJs(suffix)}'
    };

    const low = Math.min(CONFIG.startValue, CONFIG.targetValue);
    const high = Math.max(CONFIG.startValue, CONFIG.targetValue);
    const from = CONFIG.direction === 'down' ? high : low;
    const to = CONFIG.direction === 'down' ? low : high;
    const span = Math.abs(to - from);

    const container = document.getElementById('tileContainer');
    const barFill = document.getElementById('barFill');
    const toggleBtn = document.getElementById('toggleBtn');
    const replayBtn = document.getElementById('replayBtn');
    const resetBtn = document.getElementById('resetBtn');

    const formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: CONFIG.decimals,
      maximumFractionDigits: CONFIG.decimals,
      useGrouping: CONFIG.useGrouping
    });

    let current = from;
    let timer = null;
    let state = 'idle';

    function render(val) {
      const str = CONFIG.prefix + formatter.format(val) + CONFIG.suffix;
      container.innerHTML = '';
      for (const ch of str) {
        const el = document.createElement('span');
        el.className = /\\d/.test(ch) ? 'tile' : 'sep';
        el.textContent = ch;
        container.appendChild(el);
      }
      const pct = span === 0 ? 100 : Math.min(100, (Math.abs(val - from) / span) * 100);
      barFill.style.width = pct.toFixed(1) + '%';
    }

    function updateLabel() {
      toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play');
    }

    function stop() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    }

    function run() {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        current = to;
        render(current);
        state = 'completed';
        updateLabel();
        return;
      }
      state = 'playing';
      updateLabel();
      const sign = CONFIG.direction === 'down' ? -1 : 1;
      timer = setInterval(() => {
        const next = current + sign * CONFIG.step;
        const done = CONFIG.direction === 'down' ? next <= to : next >= to;
        current = done ? to : Number(next.toFixed(4));
        render(current);
        if (done) {
          stop();
          state = 'completed';
          updateLabel();
        }
      }, CONFIG.intervalMs);
    }

    function replay() {
      stop();
      current = from;
      render(current);
      run();
    }

    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') {
        stop();
        state = 'paused';
        updateLabel();
      } else if (current === to) {
        replay();
      } else {
        run();
      }
    });

    replayBtn.addEventListener('click', replay);
    resetBtn.addEventListener('click', () => {
      stop();
      current = from;
      state = 'idle';
      render(current);
      updateLabel();
    });

    render(from);
    run();
  </script>
</body>
</html>
`;
  return { code, filename: 'counting-number-animation.html', language: 'html' };
}

function generatePercentageCounter(format: CodeFormat, s: CustomizationState) {
  const percentage = Math.max(0, Math.min(100, s.percentage ?? 85));
  const decimals = s.decimals ?? 0;
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const trackColor = s.trackColor ?? '#ebedf2';
  const backgroundColor = s.backgroundColor || '#ffffff';
  const fontSize = s.fontSize ?? 52;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS_MAP}

export interface PercentageCounterProps {
  percentage?: number;
  decimals?: number;
  durationMs?: number;
  easing?: EasingPreset;
  primaryColor?: string;
  secondaryColor?: string;
  trackColor?: string;
  backgroundColor?: string;
  fontSize?: number;
  autoPlay?: boolean;
}

export function PercentageCounter({
  percentage = ${percentage},
  decimals = ${decimals},
  durationMs = ${durationMs},
  easing = '${easing}',
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  trackColor = '${trackColor}',
  backgroundColor = '${backgroundColor}',
  fontSize = ${fontSize},
  autoPlay = true,
}: PercentageCounterProps) {
  const safeTarget = Math.max(0, Math.min(100, percentage));
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>(
    autoPlay ? 'playing' : 'idle'
  );
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next;
    setProgress(next);
    if (next < 1) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      startRef.current = null;
      setState('completed');
    }
  }, [durationMs]);

  const startFrom = useCallback((from: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pausedRef.current = 1;
      setProgress(1);
      setState('completed');
      return;
    }
    pausedRef.current = from;
    startRef.current = null;
    setProgress(from);
    setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => {
    if (autoPlay) startFrom(0);
    return stop;
  }, [autoPlay, safeTarget, durationMs, easing, startFrom, stop]);

  const current = safeTarget * applyEasing(progress, easing);

  return (
    <div
      className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-slate-200 px-8 py-9 text-center shadow-sm"
      style={{ backgroundColor }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Number(current.toFixed(decimals))}
    >
      <div className="inline-flex items-baseline gap-1 font-bold leading-none tabular-nums">
        <span style={{ fontSize, color: primaryColor }}>{current.toFixed(decimals)}</span>
        <span style={{ fontSize: Math.max(18, fontSize * 0.5), color: secondaryColor }}>%</span>
      </div>

      <div className="mt-5 h-2 w-full max-w-[220px] overflow-hidden rounded-full" style={{ backgroundColor: trackColor }}>
        <div
          className="h-full rounded-full"
          style={{ width: \`\${current}%\`, background: \`linear-gradient(90deg, \${primaryColor}, \${secondaryColor})\` }}
        />
      </div>

      <div className="mt-5 flex gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'PercentageCounter.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Percentage Counter — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #f6f7fb;
      font-family: Inter, system-ui, sans-serif;
    }
    .card {
      width: min(92vw, 360px);
      padding: 36px 28px;
      border-radius: 16px;
      background: ${backgroundColor};
      border: 1px solid #e2e5ec;
      box-shadow: 0 4px 18px rgba(15, 17, 21, 0.06);
      text-align: center;
    }
    .value { display: inline-flex; align-items: baseline; gap: 4px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .num { font-size: ${fontSize}px; color: ${primaryColor}; line-height: 1; }
    .pct { font-size: ${Math.max(18, Math.round(fontSize * 0.5))}px; color: ${secondaryColor}; }
    .track { width: 220px; max-width: 100%; height: 8px; margin: 20px auto 0; border-radius: 9999px; background: ${trackColor}; overflow: hidden; }
    .fill { height: 100%; width: 0%; border-radius: 9999px; background: linear-gradient(90deg, ${primaryColor}, ${secondaryColor}); }
    .controls { margin-top: 22px; display: flex; justify-content: center; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card" id="pctCard" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div class="value"><span class="num" id="pctValue">0</span><span class="pct">%</span></div>
    <div class="track"><div class="fill" id="pctFill"></div></div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>

  <script>
    const CONFIG = {
      percentage: ${percentage},
      decimals: ${decimals},
      durationMs: ${durationMs},
      easing: '${easing}'
    };

    ${EASING_JS_MAP}

    const cardEl = document.getElementById('pctCard');
    const valEl = document.getElementById('pctValue');
    const fillEl = document.getElementById('pctFill');
    const toggleBtn = document.getElementById('toggleBtn');
    const replayBtn = document.getElementById('replayBtn');
    const resetBtn = document.getElementById('resetBtn');

    let rafId = null, startTime = null, progress = 0, state = 'idle';

    function render(p) {
      const val = CONFIG.percentage * applyEasing(p, CONFIG.easing);
      valEl.textContent = val.toFixed(CONFIG.decimals);
      fillEl.style.width = val + '%';
      cardEl.setAttribute('aria-valuenow', val.toFixed(CONFIG.decimals));
    }

    function stop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
    function updateBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }

    function tick(now) {
      if (startTime === null) startTime = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - startTime) / Math.max(100, CONFIG.durationMs));
      render(progress);
      if (progress < 1) rafId = requestAnimationFrame(tick);
      else { rafId = null; startTime = null; state = 'completed'; updateBtn(); }
    }

    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        progress = 1; render(1); state = 'completed'; updateBtn(); return;
      }
      progress = p; startTime = null; state = 'playing'; render(p); updateBtn();
      rafId = requestAnimationFrame(tick);
    }

    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') { stop(); startTime = null; state = 'paused'; updateBtn(); }
      else startFrom(progress >= 1 ? 0 : progress);
    });
    replayBtn.addEventListener('click', () => startFrom(0));
    resetBtn.addEventListener('click', () => { stop(); progress = 0; startTime = null; state = 'idle'; render(0); updateBtn(); });

    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'percentage-counter.html', language: 'html' };
}

function generateCircularProgressIndicator(
  format: CodeFormat,
  s: CustomizationState
) {
  const percentage = Math.max(0, Math.min(100, s.percentage ?? 78));
  const decimals = s.decimals ?? 0;
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const trackColor = s.trackColor ?? '#e2e5ec';
  const componentSize = s.componentSize ?? 180;
  const strokeWidth = s.strokeWidth ?? 12;
  const strokeCap = s.strokeCap ?? 'round';
  const showPercentage = s.showPercentage ?? true;
  const centerText = s.centerText ?? 'Completed';
  const fontSize = s.fontSize ?? 34;

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

${EASING_TS_MAP}

export interface CircularProgressIndicatorProps {
  percentage?: number;
  decimals?: number;
  durationMs?: number;
  easing?: EasingPreset;
  primaryColor?: string;
  secondaryColor?: string;
  trackColor?: string;
  size?: number;
  strokeWidth?: number;
  strokeCap?: 'round' | 'butt';
  showPercentage?: boolean;
  centerText?: string;
  fontSize?: number;
  autoPlay?: boolean;
}

export function CircularProgressIndicator({
  percentage = ${percentage},
  decimals = ${decimals},
  durationMs = ${durationMs},
  easing = '${easing}',
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  trackColor = '${trackColor}',
  size = ${componentSize},
  strokeWidth = ${strokeWidth},
  strokeCap = '${strokeCap}',
  showPercentage = ${showPercentage},
  centerText = '${escJs(centerText)}',
  fontSize = ${fontSize},
  autoPlay = true,
}: CircularProgressIndicatorProps) {
  const gradientId = useId().replace(/:/g, '');
  const safeTarget = Math.max(0, Math.min(100, percentage));
  const center = size / 2;
  const radius = Math.max(10, center - strokeWidth / 2 - 2);
  const circumference = 2 * Math.PI * radius;

  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>(
    autoPlay ? 'playing' : 'idle'
  );
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next;
    setProgress(next);
    if (next < 1) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      startRef.current = null;
      setState('completed');
    }
  }, [durationMs]);

  const startFrom = useCallback((from: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pausedRef.current = 1;
      setProgress(1);
      setState('completed');
      return;
    }
    pausedRef.current = from;
    startRef.current = null;
    setProgress(from);
    setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => {
    if (autoPlay) startFrom(0);
    return stop;
  }, [autoPlay, safeTarget, durationMs, easing, startFrom, stop]);

  const current = safeTarget * applyEasing(progress, easing);
  const dashOffset = circumference * (1 - current / 100);

  return (
    <div className="inline-flex flex-col items-center gap-4">
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: size, height: size }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Number(current.toFixed(decimals))}
      >
        <svg width={size} height={size} viewBox={\`0 0 \${size} \${size}\`} className="-rotate-90 block">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primaryColor} />
              <stop offset="100%" stopColor={secondaryColor} />
            </linearGradient>
          </defs>
          <circle cx={center} cy={center} r={radius} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={\`url(#\${gradientId})\`}
            strokeWidth={strokeWidth}
            strokeLinecap={strokeCap}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
          {showPercentage && (
            <span className="font-bold leading-none tabular-nums text-slate-900" style={{ fontSize: Math.min(fontSize, Math.max(16, size * 0.24)) }}>
              {current.toFixed(decimals)}%
            </span>
          )}
          {centerText && <span className="mt-1 text-[11px] font-medium text-slate-500">{centerText}</span>}
        </div>
      </div>

      <div className="flex gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'CircularProgressIndicator.tsx', language: 'tsx' };
  }

  const center = componentSize / 2;
  const radius = Math.max(10, center - strokeWidth / 2 - 2);
  const circumference = 2 * Math.PI * radius;

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Circular Progress Indicator — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; }
    .wrap { display: flex; flex-direction: column; align-items: center; gap: 18px; }
    .gauge { position: relative; width: ${componentSize}px; height: ${componentSize}px; }
    svg { display: block; transform: rotate(-90deg); }
    .overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 12px; pointer-events: none; }
    .pct { font-size: ${Math.min(fontSize, Math.max(16, Math.round(componentSize * 0.24)))}px; font-weight: 700; line-height: 1; color: #0f1115; font-variant-numeric: tabular-nums; }
    .label { margin-top: 4px; font-size: 11px; font-weight: 500; color: #5f6675; }
    .controls { display: flex; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="gauge" id="gauge" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <svg width="${componentSize}" height="${componentSize}" viewBox="0 0 ${componentSize} ${componentSize}">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${primaryColor}" />
            <stop offset="100%" stop-color="${secondaryColor}" />
          </linearGradient>
        </defs>
        <circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${trackColor}" stroke-width="${strokeWidth}" />
        <circle id="ringArc" cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="url(#ringGrad)" stroke-width="${strokeWidth}" stroke-linecap="${strokeCap}" stroke-dasharray="${circumference.toFixed(2)}" stroke-dashoffset="${circumference.toFixed(2)}" />
      </svg>
      <div class="overlay">
        ${showPercentage ? `<span class="pct" id="pctLabel">0%</span>` : ''}
        ${centerText ? `<span class="label">${escHtml(centerText)}</span>` : ''}
      </div>
    </div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>

  <script>
    const CONFIG = {
      percentage: ${percentage},
      decimals: ${decimals},
      durationMs: ${durationMs},
      easing: '${easing}',
      circumference: ${circumference.toFixed(4)}
    };

    ${EASING_JS_MAP}

    const gauge = document.getElementById('gauge');
    const arc = document.getElementById('ringArc');
    const pctLabel = document.getElementById('pctLabel');
    const toggleBtn = document.getElementById('toggleBtn');
    const replayBtn = document.getElementById('replayBtn');
    const resetBtn = document.getElementById('resetBtn');

    let rafId = null, startTime = null, progress = 0, state = 'idle';

    function render(p) {
      const val = CONFIG.percentage * applyEasing(p, CONFIG.easing);
      const offset = CONFIG.circumference * (1 - val / 100);
      arc.style.strokeDashoffset = offset.toFixed(2);
      if (pctLabel) pctLabel.textContent = val.toFixed(CONFIG.decimals) + '%';
      gauge.setAttribute('aria-valuenow', val.toFixed(CONFIG.decimals));
    }

    function stop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
    function updateBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }

    function tick(now) {
      if (startTime === null) startTime = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - startTime) / Math.max(100, CONFIG.durationMs));
      render(progress);
      if (progress < 1) rafId = requestAnimationFrame(tick);
      else { rafId = null; startTime = null; state = 'completed'; updateBtn(); }
    }

    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        progress = 1; render(1); state = 'completed'; updateBtn(); return;
      }
      progress = p; startTime = null; state = 'playing'; render(p); updateBtn();
      rafId = requestAnimationFrame(tick);
    }

    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') { stop(); startTime = null; state = 'paused'; updateBtn(); }
      else startFrom(progress >= 1 ? 0 : progress);
    });
    replayBtn.addEventListener('click', () => startFrom(0));
    resetBtn.addEventListener('click', () => { stop(); progress = 0; startTime = null; state = 'idle'; render(0); updateBtn(); });

    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'circular-progress-indicator.html', language: 'html' };
}

function generateLinearProgressBar(format: CodeFormat, s: CustomizationState) {
  const percentage = Math.max(0, Math.min(100, s.percentage ?? 72));
  const decimals = s.decimals ?? 0;
  const durationMs = s.speedMs;
  const easing: EasingPreset = s.easing ?? 'easeOutCubic';
  const primaryColor = s.primaryColor;
  const secondaryColor = s.secondaryColor;
  const trackColor = s.trackColor ?? '#e2e5ec';
  const barHeight = s.barHeight ?? 14;
  const barStyle = s.barStyle ?? 'rounded';
  const showPercentage = s.showPercentage ?? true;
  const title = s.title ?? 'Deployment Progress';
  const radius = barStyle === 'rounded' ? '9999px' : '2px';

  if (format === 'react') {
    const code = `import React, { useCallback, useEffect, useRef, useState } from 'react';

${EASING_TS_MAP}

export interface LinearProgressBarProps {
  percentage?: number;
  decimals?: number;
  durationMs?: number;
  easing?: EasingPreset;
  primaryColor?: string;
  secondaryColor?: string;
  trackColor?: string;
  height?: number;
  barStyle?: 'rounded' | 'square';
  showPercentage?: boolean;
  title?: string;
  autoPlay?: boolean;
}

export function LinearProgressBar({
  percentage = ${percentage},
  decimals = ${decimals},
  durationMs = ${durationMs},
  easing = '${easing}',
  primaryColor = '${primaryColor}',
  secondaryColor = '${secondaryColor}',
  trackColor = '${trackColor}',
  height = ${barHeight},
  barStyle = '${barStyle}',
  showPercentage = ${showPercentage},
  title = '${escJs(title)}',
  autoPlay = true,
}: LinearProgressBarProps) {
  const safeTarget = Math.max(0, Math.min(100, percentage));
  const radius = barStyle === 'rounded' ? '9999px' : '2px';
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'completed'>(
    autoPlay ? 'playing' : 'idle'
  );
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback((now: number) => {
    if (startRef.current === null) startRef.current = now - pausedRef.current * durationMs;
    const next = Math.min(1, (now - startRef.current) / Math.max(100, durationMs));
    pausedRef.current = next;
    setProgress(next);
    if (next < 1) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      rafRef.current = null;
      startRef.current = null;
      setState('completed');
    }
  }, [durationMs]);

  const startFrom = useCallback((from: number) => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pausedRef.current = 1;
      setProgress(1);
      setState('completed');
      return;
    }
    pausedRef.current = from;
    startRef.current = null;
    setProgress(from);
    setState('playing');
    rafRef.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => {
    if (autoPlay) startFrom(0);
    return stop;
  }, [autoPlay, safeTarget, durationMs, easing, startFrom, stop]);

  const current = safeTarget * applyEasing(progress, easing);

  return (
    <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {(title || showPercentage) && (
        <div className="mb-2.5 flex items-center justify-between gap-4">
          <span className="truncate text-sm font-semibold text-slate-900">{title}</span>
          {showPercentage && (
            <span className="font-mono text-sm font-bold tabular-nums" style={{ color: primaryColor }}>
              {current.toFixed(decimals)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Number(current.toFixed(decimals))}
        aria-label={title || 'Linear progress bar'}
        className="w-full overflow-hidden"
        style={{ height, backgroundColor: trackColor, borderRadius: radius }}
      >
        <div
          className="h-full"
          style={{
            width: \`\${current}%\`,
            borderRadius: radius,
            background: \`linear-gradient(90deg, \${primaryColor}, \${secondaryColor})\`,
          }}
        />
      </div>

      <div className="mt-5 flex gap-2">
        {state === 'playing' ? (
          <button type="button" onClick={() => { stop(); startRef.current = null; setState('paused'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">Pause</button>
        ) : (
          <button type="button" onClick={() => startFrom(pausedRef.current >= 1 ? 0 : pausedRef.current)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
            {state === 'paused' ? 'Resume' : 'Play'}
          </button>
        )}
        <button type="button" onClick={() => startFrom(0)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Replay</button>
        <button type="button" onClick={() => { stop(); pausedRef.current = 0; startRef.current = null; setProgress(0); setState('idle'); }} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">Reset</button>
      </div>
    </div>
  );
}
`;
    return { code, filename: 'LinearProgressBar.tsx', language: 'tsx' };
  }

  const code = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Linear Progress Bar — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, sans-serif; }
    .card { width: min(92vw, 500px); padding: 24px; border-radius: 16px; background: #fff; border: 1px solid #e2e5ec; box-shadow: 0 4px 18px rgba(15, 17, 21, 0.06); }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 12px; }
    .title { font-size: 14px; font-weight: 600; color: #0f1115; }
    .pct { font-family: ui-monospace, monospace; font-size: 14px; font-weight: 700; color: ${primaryColor}; font-variant-numeric: tabular-nums; }
    .track { width: 100%; height: ${barHeight}px; background: ${trackColor}; border-radius: ${radius}; overflow: hidden; }
    .fill { height: 100%; width: 0%; border-radius: ${radius}; background: linear-gradient(90deg, ${primaryColor}, ${secondaryColor}); }
    .controls { margin-top: 20px; display: flex; gap: 8px; }
    button { cursor: pointer; padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; border: 1px solid #e2e5ec; background: #fff; color: #374151; }
    button.primary { border: none; color: #fff; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); }
  </style>
</head>
<body>
  <div class="card">
    ${
      title || showPercentage
        ? `<div class="header"><span class="title">${escHtml(title)}</span>${showPercentage ? '<span class="pct" id="pctLabel">0%</span>' : ''}</div>`
        : ''
    }
    <div class="track" id="barTrack" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="fill" id="barFill"></div>
    </div>
    <div class="controls">
      <button class="primary" id="toggleBtn">Pause</button>
      <button id="replayBtn">Replay</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>

  <script>
    const CONFIG = {
      percentage: ${percentage},
      decimals: ${decimals},
      durationMs: ${durationMs},
      easing: '${easing}'
    };

    ${EASING_JS_MAP}

    const track = document.getElementById('barTrack');
    const fill = document.getElementById('barFill');
    const pctLabel = document.getElementById('pctLabel');
    const toggleBtn = document.getElementById('toggleBtn');
    const replayBtn = document.getElementById('replayBtn');
    const resetBtn = document.getElementById('resetBtn');

    let rafId = null, startTime = null, progress = 0, state = 'idle';

    function render(p) {
      const val = CONFIG.percentage * applyEasing(p, CONFIG.easing);
      fill.style.width = val + '%';
      if (pctLabel) pctLabel.textContent = val.toFixed(CONFIG.decimals) + '%';
      track.setAttribute('aria-valuenow', val.toFixed(CONFIG.decimals));
    }

    function stop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
    function updateBtn() { toggleBtn.textContent = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play'); }

    function tick(now) {
      if (startTime === null) startTime = now - progress * CONFIG.durationMs;
      progress = Math.min(1, (now - startTime) / Math.max(100, CONFIG.durationMs));
      render(progress);
      if (progress < 1) rafId = requestAnimationFrame(tick);
      else { rafId = null; startTime = null; state = 'completed'; updateBtn(); }
    }

    function startFrom(p) {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        progress = 1; render(1); state = 'completed'; updateBtn(); return;
      }
      progress = p; startTime = null; state = 'playing'; render(p); updateBtn();
      rafId = requestAnimationFrame(tick);
    }

    toggleBtn.addEventListener('click', () => {
      if (state === 'playing') { stop(); startTime = null; state = 'paused'; updateBtn(); }
      else startFrom(progress >= 1 ? 0 : progress);
    });
    replayBtn.addEventListener('click', () => startFrom(0));
    resetBtn.addEventListener('click', () => { stop(); progress = 0; startTime = null; state = 'idle'; render(0); updateBtn(); });

    startFrom(0);
  </script>
</body>
</html>
`;
  return { code, filename: 'linear-progress-bar.html', language: 'html' };
}

export function generateInteractiveDataCode(
  item: ComponentItem,
  format: CodeFormat,
  settings: CustomizationState
): { code: string; filename: string; language: string } | null {
  switch (item.slug) {
    case 'animated-number-counter':
      return generateAnimatedNumberCounter(format, settings);
    case 'counting-number-animation':
      return generateCountingNumberAnimation(format, settings);
    case 'percentage-counter':
      return generatePercentageCounter(format, settings);
    case 'circular-progress-indicator':
      return generateCircularProgressIndicator(format, settings);
    case 'linear-progress-bar':
      return generateLinearProgressBar(format, settings);
    default:
      return generateInteractiveDataCodePart2(item, format, settings);
  }
}
