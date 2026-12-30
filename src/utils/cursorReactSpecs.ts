import type { CustomizationState } from '../types/component';

function escJs(v: string) {
  return v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '').replace(/\n/g, '\\n');
}

function toPascal(slug: string) {
  return slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

export function generateCursorReactCode(slug: string, name: string, s: CustomizationState): string {
  const C = toPascal(slug);
  const p = s.primaryColor;
  const sec = s.secondaryColor;
  const size = s.cursorSize ?? 24;
  const shape = s.cursorShape ?? 'circle';
  const smooth = s.followSmoothing ?? 0.18;
  const opacity = s.effectOpacity ?? 0.92;
  const hoverScale = s.hoverScale ?? 2;
  const strength = s.magneticStrength ?? 0.42;
  const radius = s.interactionRadius ?? 130;
  const trailLen = s.trailLength ?? 12;
  const spotRadius = s.spotlightRadius ?? 200;
  const spotBlur = s.spotlightBlur ?? 32;
  const strokeW = s.strokeWidth ?? 2;
  const label = escJs(s.cursorLabel ?? 'Explore');
  const pCount = s.particleCount ?? 22;
  const pSize = s.particleSize ?? 6;
  const radCss = shape === 'square' ? '6px' : shape === 'diamond' ? '4px' : '9999px';

  const header = `import React, { useEffect, useRef, useState } from 'react';

const isUnsupported = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches));
`;

  switch (slug) {
    case 'magnetic-cursor':
      return `${header}
export interface ${C}Props {
  primaryColor?: string;
  secondaryColor?: string;
  magneticStrength?: number;
  interactionRadius?: number;
  smoothing?: number;
}

export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  magneticStrength = ${strength},
  interactionRadius = ${radius},
  smoothing = ${smooth},
}: ${C}Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current;
    if (!stage) return;
    const ptr = { x: 0, y: 0, on: false };
    const pos = btnRefs.current.map(() => ({ x: 0, y: 0 }));
    let raf = 0;

    const tick = () => {
      const sr = stage.getBoundingClientRect();
      btnRefs.current.forEach((btn, i) => {
        if (!btn) return;
        let tx = 0, ty = 0;
        if (ptr.on) {
          const br = btn.getBoundingClientRect();
          const cx = br.left - sr.left + br.width / 2 - pos[i].x;
          const cy = br.top - sr.top + br.height / 2 - pos[i].y;
          const dx = ptr.x - cx, dy = ptr.y - cy;
          const d = Math.hypot(dx, dy);
          if (d < interactionRadius) {
            const pull = (1 - d / interactionRadius) * magneticStrength;
            tx = dx * pull; ty = dy * pull;
          }
        }
        pos[i].x += (tx - pos[i].x) * smoothing;
        pos[i].y += (ty - pos[i].y) * smoothing;
        btn.style.transform = \`translate3d(\${pos[i].x.toFixed(2)}px, \${pos[i].y.toFixed(2)}px, 0)\`;
      });
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; };
    const onLeave = () => { ptr.on = false; };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [magneticStrength, interactionRadius, smoothing]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center gap-5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      {['Explore UI', 'Components', 'Launch'].map((txt, i) => (
        <button
          key={txt}
          ref={(el) => { btnRefs.current[i] = el; }}
          type="button"
          className="rounded-2xl px-6 py-3 text-sm font-semibold shadow-sm will-change-transform"
          style={i === 0 ? { background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`, color: '#fff' } : { border: '1px solid #e2e5ec', background: '#fff', color: '#0f1115' }}
        >
          {txt}
        </button>
      ))}
    </div>
  );
}
`;

    case 'cursor-trail':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  trailLength = ${trailLen},
  dotSize = ${size},
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current;
    if (!stage) return;
    const pts = Array.from({ length: trailLength }, () => ({ x: 0, y: 0 }));
    const ptr = { x: 0, y: 0, on: false };
    let raf = 0;

    const tick = () => {
      if (ptr.on) {
        pts[0].x += (ptr.x - pts[0].x) * 0.55;
        pts[0].y += (ptr.y - pts[0].y) * 0.55;
        for (let i = 1; i < trailLength; i++) {
          pts[i].x += (pts[i - 1].x - pts[i].x) * smoothing;
          pts[i].y += (pts[i - 1].y - pts[i].y) * smoothing;
        }
      }
      dotRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = 1 - i / trailLength;
        el.style.transform = \`translate3d(\${pts[i].x}px, \${pts[i].y}px, 0) translate(-50%, -50%) scale(\${(0.25 + r * 0.75).toFixed(2)})\`;
        el.style.opacity = ptr.on ? (r * opacity).toFixed(2) : '0';
      });
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.on) { pts.forEach((pt) => { pt.x = ptr.x; pt.y = ptr.y; }); ptr.on = true; } };
    const onLeave = () => { ptr.on = false; };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [trailLength, smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <p className="pointer-events-none z-10 text-sm font-semibold text-slate-700">Move pointer to draw trailing nodes</p>
      {Array.from({ length: trailLength }).map((_, i) => (
        <span key={i} ref={(el) => { dotRefs.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full" style={{ width: dotSize, height: dotSize, opacity: 0, backgroundColor: i % 2 === 0 ? primaryColor : secondaryColor }} />
      ))}
    </div>
  );
}
`;

    case 'spotlight-cursor':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  spotlightRadius = ${spotRadius},
  spotlightBlur = ${spotBlur},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current;
    if (!stage) return;
    let raf = 0, x = 0, y = 0, queued = false;
    const flush = () => { queued = false; stage.style.setProperty('--sx', \`\${x}px\`); stage.style.setProperty('--sy', \`\${y}px\`); stage.style.setProperty('--so', String(opacity)); };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; if (!queued) { queued = true; raf = requestAnimationFrame(flush); } };
    const onLeave = () => stage.style.setProperty('--so', '0');
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8" style={{ '--sx': '50%', '--sy': '50%', '--so': '0' } as React.CSSProperties}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={{ opacity: 'var(--so)', filter: \`blur(\${spotlightBlur}px)\`, background: \`radial-gradient(\${spotlightRadius}px circle at var(--sx) var(--sy), \${primaryColor}55, \${secondaryColor}22 45%, transparent 72%)\` }} />
      <div className="relative z-10 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
        {['Zero Rerenders', 'Theme Ready', 'Scoped Glow'].map((t) => (
          <div key={t} className="rounded-xl border border-slate-200 bg-white/90 p-4 text-sm font-semibold">{t}</div>
        ))}
      </div>
    </div>
  );
}
`;

    case 'circle-following-cursor':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  ringSize = ${size},
  strokeWidth = ${strokeW},
  hoverScale = ${hoverScale},
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, ring = ringRef.current, dot = dotRef.current;
    if (!stage || !ring || !dot) return;
    const ptr = { x: 0, y: 0, rx: 0, ry: 0, vis: false, hover: false };
    let raf = 0;
    const tick = () => {
      ptr.rx += (ptr.x - ptr.rx) * smoothing; ptr.ry += (ptr.y - ptr.ry) * smoothing;
      ring.style.transform = \`translate3d(\${ptr.rx}px,\${ptr.ry}px,0) translate(-50%,-50%) scale(\${ptr.hover ? hoverScale : 1})\`;
      ring.style.opacity = ptr.vis ? String(opacity) : '0';
      dot.style.transform = \`translate3d(\${ptr.x}px,\${ptr.y}px,0) translate(-50%,-50%)\`;
      dot.style.opacity = ptr.vis ? '1' : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.rx = ptr.x; ptr.ry = ptr.y; ptr.vis = true; } ptr.hover = !!(e.target as HTMLElement)?.closest('[data-ring]'); };
    const onLeave = () => { ptr.vis = false; ptr.hover = false; };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [smoothing, hoverScale, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <button data-ring type="button" className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold">Hover to Expand Ring</button>
      <div ref={ringRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full" style={{ width: ringSize, height: ringSize, border: \`\${strokeWidth}px solid \${primaryColor}\`, opacity: 0 }} />
      <span ref={dotRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-2 rounded-full" style={{ backgroundColor: secondaryColor, opacity: 0 }} />
    </div>
  );
}
`;

    case 'smooth-following-cursor':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  cursorSize = ${size},
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, el = followerRef.current;
    if (!stage || !el) return;
    const ptr = { x: 0, y: 0, fx: 0, fy: 0, vis: false };
    let raf = 0;
    const tick = () => {
      const dx = ptr.x - ptr.fx, dy = ptr.y - ptr.fy;
      ptr.fx += dx * smoothing; ptr.fy += dy * smoothing;
      const stretch = 1 + Math.min(35, Math.hypot(dx, dy)) * 0.012;
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      el.style.transform = \`translate3d(\${ptr.fx}px,\${ptr.fy}px,0) translate(-50%,-50%) rotate(\${ang.toFixed(1)}deg) scale(\${stretch.toFixed(2)}, \${(1/Math.sqrt(stretch)).toFixed(2)})\`;
      el.style.opacity = ptr.vis ? String(opacity) : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.fx = ptr.x; ptr.fy = ptr.y; ptr.vis = true; } };
    const onLeave = () => { ptr.vis = false; };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <p className="pointer-events-none z-10 text-sm font-semibold text-slate-700">Organic lerp follower with velocity stretch</p>
      <div ref={followerRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ width: cursorSize, height: cursorSize, borderRadius: '${radCss}', background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`, opacity: 0 }} />
    </div>
  );
}
`;

    case 'cursor-glow-effect':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  glowRadius = ${spotRadius},
  blurPx = ${spotBlur},
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, el = glowRef.current;
    if (!stage || !el) return;
    const ptr = { x: 0, y: 0, gx: 0, gy: 0, vis: false };
    let raf = 0;
    const tick = () => {
      ptr.gx += (ptr.x - ptr.gx) * smoothing; ptr.gy += (ptr.y - ptr.gy) * smoothing;
      el.style.transform = \`translate3d(\${ptr.gx}px,\${ptr.gy}px,0) translate(-50%,-50%)\`;
      el.style.opacity = ptr.vis ? String(opacity) : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.gx = ptr.x; ptr.gy = ptr.y; ptr.vis = true; } };
    const onLeave = () => { ptr.vis = false; };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <div ref={glowRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full" style={{ width: glowRadius * 1.4, height: glowRadius * 1.4, filter: \`blur(\${blurPx}px)\`, background: \`radial-gradient(circle, \${primaryColor}, \${secondaryColor}66 45%, transparent 72%)\`, opacity: 0 }} />
      <div className="relative z-10 rounded-2xl border border-slate-200 bg-white/90 px-6 py-4 text-sm font-semibold">Ambient Pointer Aura</div>
    </div>
  );
}
`;

    case 'text-following-cursor':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  defaultLabel = '${label}',
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(defaultLabel);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, pill = pillRef.current;
    if (!stage || !pill) return;
    const ptr = { x: 0, y: 0, px: 0, py: 0, vis: false, lbl: '' };
    let raf = 0;
    const tick = () => {
      ptr.px += (ptr.x - ptr.px) * smoothing; ptr.py += (ptr.y - ptr.py) * smoothing;
      pill.style.transform = \`translate3d(\${ptr.px + 14}px,\${ptr.py + 14}px,0)\`;
      pill.style.opacity = ptr.vis ? String(opacity) : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      ptr.x = Math.min(r.width - 96, Math.max(8, e.clientX - r.left));
      ptr.y = Math.min(r.height - 44, Math.max(8, e.clientY - r.top));
      if (!ptr.vis) { ptr.px = ptr.x; ptr.py = ptr.y; ptr.vis = true; }
      const z = (e.target as HTMLElement)?.closest('[data-cursor-label]') as HTMLElement | null;
      const next = z?.dataset.cursorLabel || '';
      if (next !== ptr.lbl) { ptr.lbl = next; setText(next || defaultLabel); }
    };
    const onLeave = () => { ptr.vis = false; ptr.lbl = ''; setText(defaultLabel); };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [defaultLabel, smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {[['View', 'Case Study'], ['Explore', 'Design System'], ['Open', 'Live Demo']].map(([lbl, title]) => (
          <div key={title} data-cursor-label={lbl} className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 text-sm font-semibold">{title}</div>
        ))}
      </div>
      <div ref={pillRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-md" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\`, opacity: 0 }}>{text}</div>
    </div>
  );
}
`;

    case 'cursor-image-effect':
      return `${header}
const ROWS = [
  { id: 0, title: 'Analytics Dashboard', grad: 'linear-gradient(135deg,#6d4aff,#2563eb)' },
  { id: 1, title: 'Interactive Motion', grad: 'linear-gradient(135deg,#0ea5e9,#6366f1)' },
  { id: 2, title: 'Design Token Engine', grad: 'linear-gradient(135deg,#8b5cf6,#ec4899)' },
];

export function ${C}({ smoothing = ${smooth}, opacity = ${opacity}, borderColor = '${sec}' }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, card = cardRef.current;
    if (!stage || !card) return;
    const ptr = { x: 0, y: 0, cx: 0, cy: 0, vis: false };
    let raf = 0;
    const tick = () => {
      const dx = ptr.x - ptr.cx; ptr.cx += dx * smoothing; ptr.cy += (ptr.y - ptr.cy) * smoothing;
      card.style.transform = \`translate3d(\${ptr.cx + 16}px,\${ptr.cy - 44}px,0) rotate(\${Math.max(-10, Math.min(10, dx * 0.2)).toFixed(1)}deg)\`;
      card.style.opacity = ptr.vis ? String(opacity) : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      const row = (e.target as HTMLElement)?.closest('[data-row]') as HTMLElement | null;
      if (row) { setActive(Number(row.dataset.row)); if (!ptr.vis) { ptr.cx = ptr.x; ptr.cy = ptr.y; ptr.vis = true; } }
      else ptr.vis = false;
    };
    const onLeave = () => { ptr.vis = false; };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <div className="w-full max-w-md divide-y rounded-2xl border border-slate-200">
        {ROWS.map((row) => <div key={row.id} data-row={row.id} className="cursor-pointer px-5 py-4 text-sm font-semibold">{row.title}</div>)}
      </div>
      <div ref={cardRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 w-36 rounded-xl border bg-white p-2 shadow-lg" style={{ borderColor, opacity: 0 }}>
        <div className="h-20 rounded-lg" style={{ background: ROWS[active].grad }} />
        <div className="mt-1.5 truncate text-[11px] font-semibold">{ROWS[active].title}</div>
      </div>
    </div>
  );
}
`;

    case 'particle-cursor-trail':
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  particleCount = ${pCount},
  particleSize = ${pSize},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, canvas = canvasRef.current, ctx = canvas?.getContext('2d');
    if (!stage || !canvas || !ctx) return;
    const pool: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    const max = Math.min(120, particleCount * 3);
    const resize = () => { const r = stage.getBoundingClientRect(); canvas.width = r.width; canvas.height = r.height; };
    resize();
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < Math.max(1, Math.round(particleCount / 10)); i++) {
        if (pool.length >= max) pool.shift();
        const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 2;
        pool.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.3, life: 1, color: Math.random() > 0.5 ? primaryColor : secondaryColor });
      }
    };
    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = pool.length - 1; i >= 0; i--) {
        const pt = pool[i]; pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.022;
        if (pt.life <= 0) { pool.splice(i, 1); continue; }
        ctx.globalAlpha = pt.life * opacity; ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.2, particleSize * pt.life), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    stage.addEventListener('pointermove', onMove); window.addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); window.removeEventListener('resize', resize); };
  }, [primaryColor, secondaryColor, particleCount, particleSize, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <p className="pointer-events-none relative z-10 text-sm font-semibold text-slate-700">Move pointer to emit canvas particles</p>
    </div>
  );
}
`;

    case 'interactive-hover-cursor':
      return `${header}
type Mode = 'default' | 'View' | 'Drag' | 'Go';

export function ${C}({ primaryColor = '${p}', secondaryColor = '${sec}', smoothing = ${smooth}, opacity = ${opacity} }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('default');

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, badge = badgeRef.current;
    if (!stage || !badge) return;
    const ptr = { x: 0, y: 0, bx: 0, by: 0, vis: false, m: 'default' as Mode };
    let raf = 0;
    const tick = () => {
      ptr.bx += (ptr.x - ptr.bx) * smoothing; ptr.by += (ptr.y - ptr.by) * smoothing;
      badge.style.transform = \`translate3d(\${ptr.bx}px,\${ptr.by}px,0) translate(-50%,-50%)\`;
      badge.style.opacity = ptr.vis ? String(opacity) : '0';
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      if (!ptr.vis) { ptr.bx = ptr.x; ptr.by = ptr.y; ptr.vis = true; }
      const zone = (e.target as HTMLElement)?.closest('[data-mode]') as HTMLElement | null;
      const next = (zone?.dataset.mode as Mode) || 'default';
      if (next !== ptr.m) { ptr.m = next; setMode(next); }
    };
    const onLeave = () => { ptr.vis = false; ptr.m = 'default'; setMode('default'); };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); };
  }, [smoothing, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
      <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {[['View', 'Gallery Tile'], ['Drag', 'Carousel Zone'], ['Go', 'CTA Card']].map(([m, t]) => (
          <div key={m} data-mode={m} className="flex h-24 items-center justify-center rounded-2xl border border-slate-200 text-sm font-semibold">{t}</div>
        ))}
      </div>
      <div ref={badgeRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 flex items-center justify-center rounded-full text-xs font-semibold text-white transition-all duration-150" style={{ width: mode === 'default' ? 18 : 68, height: mode === 'default' ? 18 : 34, background: mode === 'Drag' ? secondaryColor : mode === 'Go' ? '#10b981' : primaryColor, opacity: 0 }}>
        {mode === 'default' ? '' : mode}
      </div>
    </div>
  );
}
`;

    default:
      // custom-cursor and cursor-scale-on-hover distinct shape/hover/click behavior
      return `${header}
export function ${C}({
  primaryColor = '${p}',
  secondaryColor = '${sec}',
  cursorSize = ${size},
  hoverScale = ${hoverScale},
  smoothing = ${smooth},
  opacity = ${opacity},
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUnsupported()) return;
    const stage = stageRef.current, el = cursorRef.current;
    if (!stage || !el) return;
    const ptr = { x: 0, y: 0, cx: 0, cy: 0, vis: false, hover: false, down: false };
    let raf = 0;
    const tick = () => {
      ptr.cx += (ptr.x - ptr.cx) * smoothing; ptr.cy += (ptr.y - ptr.cy) * smoothing;
      const sc = ptr.down ? 0.78 : ptr.hover ? hoverScale : 1;
      el.style.transform = \`translate3d(\${ptr.cx}px,\${ptr.cy}px,0) translate(-50%,-50%) scale(\${sc}) rotate(${shape === 'diamond' ? '45deg' : '0deg'})\`;
      el.style.opacity = ptr.vis ? String(opacity) : '0';
      ${slug === 'cursor-scale-on-hover' ? `el.style.backgroundColor = ptr.hover ? \`\${primaryColor}26\` : primaryColor;` : ''}
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.cx = ptr.x; ptr.cy = ptr.y; ptr.vis = true; } ptr.hover = !!(e.target as HTMLElement)?.closest('[data-target]'); };
    const onLeave = () => { ptr.vis = false; ptr.hover = false; ptr.down = false; };
    const onDown = () => { ptr.down = true; };
    const onUp = () => { ptr.down = false; };
    stage.addEventListener('pointermove', onMove); stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown); stage.addEventListener('pointerup', onUp);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointermove', onMove); stage.removeEventListener('pointerleave', onLeave); stage.removeEventListener('pointerdown', onDown); stage.removeEventListener('pointerup', onUp); };
  }, [primaryColor, smoothing, hoverScale, opacity]);

  return (
    <div ref={stageRef} className="relative flex min-h-[300px] items-center justify-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 ${slug === 'custom-cursor' ? 'sm:cursor-none' : ''}">
      <button data-target type="button" className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white" style={{ background: \`linear-gradient(135deg, \${primaryColor}, \${secondaryColor})\` }}>
        ${name}
      </button>
      <div ref={cursorRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ width: cursorSize, height: cursorSize, borderRadius: '${radCss}', opacity: 0, backgroundColor: '${shape === 'ring' ? 'transparent' : p}', border: '2px solid ${shape === 'ring' ? p : sec}' }} />
    </div>
  );
}
`;
  }
}
