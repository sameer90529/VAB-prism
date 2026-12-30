import { useEffect, useRef } from 'react';
import { ArrowUpRight, Layers, Sparkles } from 'lucide-react';
import type { CursorShapePreset } from '../../../types/component';

interface BaseCursorProps {
  primaryColor: string;
  secondaryColor: string;
  effectOpacity: number;
}

function getShapeStyles(shape: CursorShapePreset): { borderRadius: string; rotate: string } {
  switch (shape) {
    case 'square':
      return { borderRadius: '6px', rotate: '0deg' };
    case 'diamond':
      return { borderRadius: '4px', rotate: '45deg' };
    case 'ring':
      return { borderRadius: '9999px', rotate: '0deg' };
    default:
      return { borderRadius: '9999px', rotate: '0deg' };
  }
}

/* =========================================================================
   1. CUSTOM CURSOR
   ========================================================================= */
export interface CustomCursorLiveProps extends BaseCursorProps {
  cursorSize: number;
  cursorShape: CursorShapePreset;
  followSmoothing: number;
  hoverScale: number;
}

export function CustomCursorLive({
  primaryColor,
  secondaryColor,
  cursorSize,
  cursorShape,
  followSmoothing,
  hoverScale,
  effectOpacity,
}: CustomCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    visible: false,
    hovering: false,
    pressed: false,
  });

  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;

    const ease = Math.max(0.08, Math.min(0.45, followSmoothing));
    let rafId = 0;

    const render = () => {
      const s = stateRef.current;
      s.x += (s.tx - s.x) * ease;
      s.y += (s.ty - s.y) * ease;
      const scale = s.pressed ? 0.78 : s.hovering ? hoverScale : 1;
      const rot = cursorShape === 'diamond' ? '45deg' : '0deg';
      cursor.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${rot})`;
      cursor.style.opacity = s.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      stateRef.current.tx = e.clientX - rect.left;
      stateRef.current.ty = e.clientY - rect.top;
      if (!stateRef.current.visible) {
        stateRef.current.x = stateRef.current.tx;
        stateRef.current.y = stateRef.current.ty;
        stateRef.current.visible = true;
      }
      const target = e.target as HTMLElement | null;
      stateRef.current.hovering = Boolean(target?.closest('[data-cursor-target]'));
    };

    const onLeave = () => {
      stateRef.current.visible = false;
      stateRef.current.hovering = false;
      stateRef.current.pressed = false;
    };

    const onDown = () => { stateRef.current.pressed = true; };
    const onUp = () => { stateRef.current.pressed = false; };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointerup', onUp);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointerup', onUp);
    };
  }, [followSmoothing, hoverScale, cursorShape, effectOpacity]);

  const shape = getShapeStyles(cursorShape);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="custom-cursor"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-6 overflow-hidden p-8 select-none sm:cursor-none"
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          data-cursor-target="true"
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 sm:cursor-none"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          Primary Action
        </button>
        <button
          type="button"
          data-cursor-target="true"
          className="rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors sm:cursor-none"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
        >
          Hover &amp; Click Me
        </button>
      </div>

      <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
        Hover over the buttons or click anywhere inside this stage.
      </p>

      <div
        ref={cursorRef}
        data-cursor-el="true"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 transition-[background-color,border-color] duration-150"
        style={{
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          borderRadius: shape.borderRadius,
          opacity: 0,
          backgroundColor: cursorShape === 'ring' ? 'transparent' : primaryColor,
          border: `2px solid ${cursorShape === 'ring' ? primaryColor : secondaryColor}`,
        }}
      />
    </div>
  );
}

/* =========================================================================
   2. MAGNETIC CURSOR
   ========================================================================= */
export interface MagneticCursorLiveProps extends BaseCursorProps {
  magneticStrength: number;
  interactionRadius: number;
  followSmoothing: number;
}

export function MagneticCursorLive({
  primaryColor,
  secondaryColor,
  magneticStrength,
  interactionRadius,
  followSmoothing,
}: MagneticCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const innerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ptr = { x: -9999, y: -9999, active: false };
    const positions = itemRefs.current.map(() => ({ x: 0, y: 0 }));
    const ease = Math.max(0.08, Math.min(0.4, followSmoothing));
    let rafId = 0;

    const tick = () => {
      itemRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        let tx = 0;
        let ty = 0;
        if (ptr.active) {
          const rect = btn.getBoundingClientRect();
          const stageRect = stage.getBoundingClientRect();
          const cx = rect.left - stageRect.left + rect.width / 2 - positions[idx].x;
          const cy = rect.top - stageRect.top + rect.height / 2 - positions[idx].y;
          const dx = ptr.x - cx;
          const dy = ptr.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < interactionRadius) {
            const pull = (1 - dist / interactionRadius) * magneticStrength;
            tx = dx * pull;
            ty = dy * pull;
          }
        }
        positions[idx].x += (tx - positions[idx].x) * ease;
        positions[idx].y += (ty - positions[idx].y) * ease;
        btn.style.transform = `translate3d(${positions[idx].x.toFixed(2)}px, ${positions[idx].y.toFixed(2)}px, 0)`;
        const inner = innerRefs.current[idx];
        if (inner) {
          inner.style.transform = `translate3d(${(positions[idx].x * 0.25).toFixed(2)}px, ${(positions[idx].y * 0.25).toFixed(2)}px, 0)`;
        }
      });
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.active = true;
    };

    const onLeave = () => {
      ptr.active = false;
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [magneticStrength, interactionRadius, followSmoothing]);

  const labels = [
    { text: 'Explore UI', icon: ArrowUpRight, primary: true },
    { text: 'Components', icon: Layers, primary: false },
    { text: 'Launch', icon: Sparkles, primary: false },
  ];

  return (
    <div
      ref={stageRef}
      data-cursor-stage="magnetic-cursor"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-6 overflow-hidden p-8"
    >
      <div className="flex flex-wrap items-center justify-center gap-6">
        {labels.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={item.text}
              type="button"
              ref={(el) => { itemRefs.current[idx] = el; }}
              data-magnetic-item="true"
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border px-6 text-sm font-semibold shadow-sm will-change-transform"
              style={
                item.primary
                  ? {
                      background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                      borderColor: 'transparent',
                      color: '#ffffff',
                    }
                  : {
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-primary)',
                    }
              }
            >
              <span
                ref={(el) => { innerRefs.current[idx] = el; }}
                className="inline-flex items-center gap-2 will-change-transform"
              >
                <Icon className="h-4 w-4" />
                {item.text}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
        Approach any button — it smoothly pulls toward your pointer within {interactionRadius}px.
      </p>
    </div>
  );
}

/* =========================================================================
   3. CURSOR TRAIL
   ========================================================================= */
export interface CursorTrailLiveProps extends BaseCursorProps {
  trailLength: number;
  cursorSize: number;
  followSmoothing: number;
}

export function CursorTrailLive({
  primaryColor,
  secondaryColor,
  trailLength,
  cursorSize,
  followSmoothing,
  effectOpacity,
}: CursorTrailLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const count = Math.max(4, Math.min(24, Math.round(trailLength)));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const pts = Array.from({ length: count }, () => ({ x: 0, y: 0 }));
    const ptr = { x: 0, y: 0, active: false };
    const ease = Math.max(0.12, Math.min(0.55, followSmoothing));
    let rafId = 0;

    const tick = () => {
      if (ptr.active) {
        pts[0].x += (ptr.x - pts[0].x) * Math.min(0.75, ease * 1.5);
        pts[0].y += (ptr.y - pts[0].y) * Math.min(0.75, ease * 1.5);
        for (let i = 1; i < count; i++) {
          pts[i].x += (pts[i - 1].x - pts[i].x) * ease;
          pts[i].y += (pts[i - 1].y - pts[i].y) * ease;
        }
      }
      for (let i = 0; i < count; i++) {
        const el = dotRefs.current[i];
        if (!el) continue;
        const ratio = 1 - i / count;
        el.style.transform = `translate3d(${pts[i].x}px, ${pts[i].y}px, 0) translate(-50%, -50%) scale(${(0.25 + ratio * 0.75).toFixed(2)})`;
        el.style.opacity = ptr.active ? (ratio * effectOpacity).toFixed(2) : '0';
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.active) {
        pts.forEach((p) => { p.x = ptr.x; p.y = ptr.y; });
        ptr.active = true;
      }
    };

    const onLeave = () => {
      ptr.active = false;
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [count, followSmoothing, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="cursor-trail"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center overflow-hidden p-8"
    >
      <div
        className="pointer-events-none relative z-10 rounded-2xl border px-6 py-4 text-center"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
      >
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Sweep your pointer across the canvas
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
          {count} interpolated trail nodes fading cleanly on leave
        </p>
      </div>

      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          ref={(el) => { dotRefs.current[i] = el; }}
          data-trail-dot="true"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 rounded-full will-change-transform"
          style={{
            width: `${cursorSize}px`,
            height: `${cursorSize}px`,
            opacity: 0,
            backgroundColor: i % 2 === 0 ? primaryColor : secondaryColor,
          }}
        />
      ))}
    </div>
  );
}

/* =========================================================================
   4. SPOTLIGHT CURSOR
   ========================================================================= */
export interface SpotlightCursorLiveProps extends BaseCursorProps {
  spotlightRadius: number;
  spotlightBlur: number;
}

export function SpotlightCursorLive({
  primaryColor,
  secondaryColor,
  spotlightRadius,
  spotlightBlur,
  effectOpacity,
}: SpotlightCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;
    let pending = false;

    const flush = () => {
      pending = false;
      stage.style.setProperty('--spot-x', `${nextX}px`);
      stage.style.setProperty('--spot-y', `${nextY}px`);
      stage.style.setProperty('--spot-opacity', String(effectOpacity));
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      nextX = e.clientX - rect.left;
      nextY = e.clientY - rect.top;
      if (!pending) {
        pending = true;
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const onLeave = () => {
      stage.style.setProperty('--spot-opacity', '0');
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [effectOpacity]);

  const cards = [
    { title: 'Zero Rerenders', desc: 'Bound directly to CSS custom properties inside rAF.' },
    { title: 'Light & Dark Ready', desc: 'Calibrated contrast across both VAB PRISM themes.' },
    { title: 'Scoped Glow', desc: 'Contained cleanly inside this bento showcase stage.' },
  ];

  return (
    <div
      ref={stageRef}
      data-cursor-stage="spotlight-cursor"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-6 sm:p-8"
      style={
        {
          '--spot-x': '50%',
          '--spot-y': '50%',
          '--spot-opacity': '0',
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden="true"
        data-spotlight-layer="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: 'var(--spot-opacity)',
          filter: `blur(${spotlightBlur}px)`,
          background: `radial-gradient(${spotlightRadius}px circle at var(--spot-x) var(--spot-y), ${primaryColor}55, ${secondaryColor}22 45%, transparent 72%)`,
        }}
      />

      <div className="relative z-10 grid w-full max-w-xl gap-3.5 sm:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border p-4 backdrop-blur-[2px]"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: primaryColor }} />
            <h3 className="mt-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{c.title}</h3>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   5. CIRCLE FOLLOWING CURSOR
   ========================================================================= */
export interface CircleFollowingCursorLiveProps extends BaseCursorProps {
  cursorSize: number;
  followSmoothing: number;
  strokeWidth: number;
  hoverScale: number;
}

export function CircleFollowingCursorLive({
  primaryColor,
  secondaryColor,
  cursorSize,
  followSmoothing,
  strokeWidth,
  hoverScale,
  effectOpacity,
}: CircleFollowingCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!stage || !ring || !dot) return;

    const ptr = { x: 0, y: 0, rx: 0, ry: 0, visible: false, hover: false };
    const ease = Math.max(0.06, Math.min(0.4, followSmoothing));
    let rafId = 0;

    const tick = () => {
      ptr.rx += (ptr.x - ptr.rx) * ease;
      ptr.ry += (ptr.y - ptr.ry) * ease;
      const scale = ptr.hover ? hoverScale : 1;
      ring.style.transform = `translate3d(${ptr.rx}px, ${ptr.ry}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      dot.style.transform = `translate3d(${ptr.x}px, ${ptr.y}px, 0) translate(-50%, -50%)`;
      dot.style.opacity = ptr.visible ? '1' : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.visible) {
        ptr.rx = ptr.x;
        ptr.ry = ptr.y;
        ptr.visible = true;
      }
      ptr.hover = Boolean((e.target as HTMLElement | null)?.closest('[data-ring-target]'));
    };

    const onLeave = () => {
      ptr.visible = false;
      ptr.hover = false;
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [followSmoothing, hoverScale, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="circle-following-cursor"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-5 overflow-hidden p-8"
    >
      <div className="flex flex-wrap justify-center gap-4">
        <button
          type="button"
          data-ring-target="true"
          className="cursor-pointer rounded-full border px-6 py-2.5 text-sm font-semibold"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
        >
          Frame Button
        </button>
        <button
          type="button"
          data-ring-target="true"
          className="cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
        >
          Expand Ring
        </button>
      </div>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 rounded-full will-change-transform"
        style={{
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          border: `${strokeWidth}px solid ${primaryColor}`,
          opacity: 0,
        }}
      />
      <span
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 h-2 w-2 rounded-full will-change-transform"
        style={{ backgroundColor: secondaryColor, opacity: 0 }}
      />
    </div>
  );
}

/* =========================================================================
   6. SMOOTH FOLLOWING CURSOR
   ========================================================================= */
export interface SmoothFollowingCursorLiveProps extends BaseCursorProps {
  cursorSize: number;
  cursorShape: CursorShapePreset;
  followSmoothing: number;
}

export function SmoothFollowingCursorLive({
  primaryColor,
  secondaryColor,
  cursorSize,
  cursorShape,
  followSmoothing,
  effectOpacity,
}: SmoothFollowingCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const follower = followerRef.current;
    if (!stage || !follower) return;

    const ptr = { x: 0, y: 0, fx: 0, fy: 0, visible: false };
    const ease = Math.max(0.04, Math.min(0.35, followSmoothing));
    let rafId = 0;

    const tick = () => {
      const dx = ptr.x - ptr.fx;
      const dy = ptr.y - ptr.fy;
      ptr.fx += dx * ease;
      ptr.fy += dy * ease;
      const speed = Math.min(35, Math.hypot(dx, dy));
      const stretch = 1 + speed * 0.012;
      const squeeze = 1 / Math.sqrt(stretch);
      const angle = cursorShape === 'diamond' ? 45 : (Math.atan2(dy, dx) * 180) / Math.PI;
      const scaleExpr =
        cursorShape === 'diamond'
          ? 'scale(1)'
          : `rotate(${angle.toFixed(1)}deg) scale(${stretch.toFixed(2)}, ${squeeze.toFixed(2)})`;
      follower.style.transform = `translate3d(${ptr.fx}px, ${ptr.fy}px, 0) translate(-50%, -50%) ${scaleExpr}${cursorShape === 'diamond' ? ' rotate(45deg)' : ''}`;
      follower.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.visible) {
        ptr.fx = ptr.x;
        ptr.fy = ptr.y;
        ptr.visible = true;
      }
    };

    const onLeave = () => {
      ptr.visible = false;
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [followSmoothing, cursorShape, effectOpacity]);

  const shape = getShapeStyles(cursorShape);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="smooth-following-cursor"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center overflow-hidden p-8"
    >
      <div
        className="pointer-events-none relative z-10 max-w-sm rounded-2xl border px-6 py-4 text-center"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
      >
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Organic lerp damping &amp; velocity stretch
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
          Move quickly to observe elastic deceleration and smooth settling.
        </p>
      </div>

      <div
        ref={followerRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 will-change-transform"
        style={{
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          borderRadius: shape.borderRadius,
          opacity: 0,
          background:
            cursorShape === 'ring'
              ? 'transparent'
              : `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
          border: cursorShape === 'ring' ? `2px solid ${primaryColor}` : 'none',
        }}
      />
    </div>
  );
}
