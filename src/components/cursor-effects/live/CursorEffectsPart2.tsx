import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MoveHorizontal, Sparkles } from 'lucide-react';

interface BaseCursorProps {
  primaryColor: string;
  secondaryColor: string;
  effectOpacity: number;
}

/* =========================================================================
   7. CURSOR GLOW EFFECT
   ========================================================================= */
export interface CursorGlowEffectLiveProps extends BaseCursorProps {
  spotlightRadius: number;
  spotlightBlur: number;
  followSmoothing: number;
}

export function CursorGlowEffectLive({
  primaryColor,
  secondaryColor,
  spotlightRadius,
  spotlightBlur,
  followSmoothing,
  effectOpacity,
}: CursorGlowEffectLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const glow = glowRef.current;
    if (!stage || !glow) return;

    const ptr = { x: 0, y: 0, gx: 0, gy: 0, visible: false };
    const ease = Math.max(0.05, Math.min(0.35, followSmoothing));
    let rafId = 0;

    const tick = () => {
      ptr.gx += (ptr.x - ptr.gx) * ease;
      ptr.gy += (ptr.y - ptr.gy) * ease;
      glow.style.transform = `translate3d(${ptr.gx}px, ${ptr.gy}px, 0) translate(-50%, -50%)`;
      glow.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.visible) {
        ptr.gx = ptr.x;
        ptr.gy = ptr.y;
        ptr.visible = true;
      }
    };

    const onLeave = () => { ptr.visible = false; };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [followSmoothing, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="cursor-glow-effect"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-8"
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 rounded-full will-change-transform"
        style={{
          width: `${spotlightRadius * 1.4}px`,
          height: `${spotlightRadius * 1.4}px`,
          filter: `blur(${spotlightBlur}px)`,
          opacity: 0,
          background: `radial-gradient(circle, ${primaryColor} 0%, ${secondaryColor}66 45%, transparent 72%)`,
        }}
      />
      <div
        className="pointer-events-none relative z-10 rounded-2xl border px-7 py-5 text-center backdrop-blur-xs"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
      >
        <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
          Ambient Pointer Aura
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          Diffused radial halo tracks gently behind your cursor.
        </p>
      </div>
    </div>
  );
}

/* =========================================================================
   8. TEXT FOLLOWING CURSOR
   ========================================================================= */
export interface TextFollowingCursorLiveProps extends BaseCursorProps {
  cursorLabel: string;
  followSmoothing: number;
}

export function TextFollowingCursorLive({
  primaryColor,
  secondaryColor,
  cursorLabel,
  followSmoothing,
  effectOpacity,
}: TextFollowingCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [activeLabel, setActiveLabel] = useState(cursorLabel);

  useEffect(() => {
    setActiveLabel(cursorLabel);
  }, [cursorLabel]);

  useEffect(() => {
    const stage = stageRef.current;
    const pill = pillRef.current;
    if (!stage || !pill) return;

    const ptr = { x: 0, y: 0, px: 0, py: 0, visible: false, hoverLabel: '' };
    const ease = Math.max(0.08, Math.min(0.4, followSmoothing));
    let rafId = 0;

    const tick = () => {
      ptr.px += (ptr.x - ptr.px) * ease;
      ptr.py += (ptr.y - ptr.py) * ease;
      const scale = ptr.visible ? (ptr.hoverLabel ? 1.05 : 0.96) : 0.7;
      pill.style.transform = `translate3d(${ptr.px + 14}px, ${ptr.py + 14}px, 0) scale(${scale})`;
      pill.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = Math.min(rect.width - 96, Math.max(8, e.clientX - rect.left));
      ptr.y = Math.min(rect.height - 44, Math.max(8, e.clientY - rect.top));
      if (!ptr.visible) {
        ptr.px = ptr.x;
        ptr.py = ptr.y;
        ptr.visible = true;
      }
      const zoned = (e.target as HTMLElement | null)?.closest('[data-cursor-label]') as HTMLElement | null;
      const label = zoned?.dataset.cursorLabel ?? '';
      if (label !== ptr.hoverLabel) {
        ptr.hoverLabel = label;
        setActiveLabel(label || cursorLabel);
      }
    };

    const onLeave = () => {
      ptr.visible = false;
      ptr.hoverLabel = '';
      setActiveLabel(cursorLabel);
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [cursorLabel, followSmoothing, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="text-following-cursor"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-6 sm:p-8"
    >
      <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'View', title: 'Case Study' },
          { label: 'Explore', title: 'Design System' },
          { label: 'Open', title: 'Live Demo' },
        ].map((tile) => (
          <div
            key={tile.title}
            data-cursor-label={tile.label}
            className="flex h-28 items-center justify-center rounded-2xl border p-4 text-center text-sm font-semibold transition-colors hover:border-[var(--accent-violet)]"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            {tile.title}
          </div>
        ))}
      </div>

      <div
        ref={pillRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white shadow-md will-change-transform"
        style={{
          opacity: 0,
          background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
        }}
      >
        {activeLabel}
      </div>
    </div>
  );
}

/* =========================================================================
   9. CURSOR SCALE ON HOVER
   ========================================================================= */
export interface CursorScaleOnHoverLiveProps extends BaseCursorProps {
  cursorSize: number;
  hoverScale: number;
  followSmoothing: number;
}

export function CursorScaleOnHoverLive({
  primaryColor,
  secondaryColor,
  cursorSize,
  hoverScale,
  followSmoothing,
  effectOpacity,
}: CursorScaleOnHoverLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const dot = dotRef.current;
    if (!stage || !dot) return;

    const ptr = { x: 0, y: 0, dx: 0, dy: 0, visible: false, hover: false };
    const ease = Math.max(0.08, Math.min(0.4, followSmoothing));
    let rafId = 0;

    const tick = () => {
      ptr.dx += (ptr.x - ptr.dx) * ease;
      ptr.dy += (ptr.y - ptr.dy) * ease;
      const scale = ptr.hover ? hoverScale : 1;
      dot.style.transform = `translate3d(${ptr.dx}px, ${ptr.dy}px, 0) translate(-50%, -50%) scale(${scale})`;
      dot.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      dot.style.backgroundColor = ptr.hover ? `${primaryColor}26` : primaryColor;
      dot.style.borderColor = ptr.hover ? secondaryColor : primaryColor;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.visible) {
        ptr.dx = ptr.x;
        ptr.dy = ptr.y;
        ptr.visible = true;
      }
      ptr.hover = Boolean((e.target as HTMLElement | null)?.closest('[data-scale-target]'));
    };

    const onLeave = () => { ptr.visible = false; ptr.hover = false; };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [hoverScale, followSmoothing, primaryColor, secondaryColor, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="cursor-scale-on-hover"
      className="relative flex h-full min-h-[300px] w-full flex-col items-center justify-center gap-6 overflow-hidden p-8"
    >
      <div className="flex flex-wrap justify-center gap-4">
        {['Design Tokens', 'Motion Curves', 'React Exports'].map((item) => (
          <div
            key={item}
            data-scale-target="true"
            className="rounded-2xl border px-5 py-3 text-sm font-semibold"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          >
            {item}
          </div>
        ))}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 rounded-full border-2 backdrop-blur-[1px] transition-colors duration-150 will-change-transform"
        style={{
          width: `${cursorSize}px`,
          height: `${cursorSize}px`,
          opacity: 0,
        }}
      />
    </div>
  );
}

/* =========================================================================
   10. CURSOR IMAGE EFFECT
   ========================================================================= */
export interface CursorImageEffectLiveProps extends BaseCursorProps {
  followSmoothing: number;
}

const PREVIEW_ROWS = [
  { id: 0, title: 'Analytics Dashboard', meta: 'Data Visualization', gradient: 'linear-gradient(135deg, #6d4aff 0%, #2563eb 100%)' },
  { id: 1, title: 'Interactive Motion', meta: 'UI Engineering', gradient: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)' },
  { id: 2, title: 'Design Token Engine', meta: 'Light & Dark Themes', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' },
];

export function CursorImageEffectLive({
  primaryColor,
  secondaryColor,
  followSmoothing,
  effectOpacity,
}: CursorImageEffectLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeRow, setActiveRow] = useState<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;

    const ptr = { x: 0, y: 0, cx: 0, cy: 0, visible: false };
    const ease = Math.max(0.08, Math.min(0.35, followSmoothing));
    let rafId = 0;

    const tick = () => {
      const dx = ptr.x - ptr.cx;
      ptr.cx += dx * ease;
      ptr.cy += (ptr.y - ptr.cy) * ease;
      const tilt = Math.max(-10, Math.min(10, dx * 0.2));
      card.style.transform = `translate3d(${ptr.cx + 18}px, ${ptr.cy - 48}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      card.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = Math.min(rect.width - 170, Math.max(0, e.clientX - rect.left));
      ptr.y = Math.min(rect.height - 60, Math.max(52, e.clientY - rect.top));
      const row = (e.target as HTMLElement | null)?.closest('[data-preview-row]') as HTMLElement | null;
      if (row) {
        const idx = Number(row.dataset.previewRow);
        if (!ptr.visible) {
          ptr.cx = ptr.x;
          ptr.cy = ptr.y;
          ptr.visible = true;
        }
        setActiveRow(idx);
      } else {
        ptr.visible = false;
        setActiveRow(null);
      }
    };

    const onLeave = () => {
      ptr.visible = false;
      setActiveRow(null);
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [followSmoothing, effectOpacity]);

  const current = activeRow !== null ? PREVIEW_ROWS[activeRow] : PREVIEW_ROWS[0];

  return (
    <div
      ref={stageRef}
      data-cursor-stage="cursor-image-effect"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-6 sm:p-8"
    >
      <div
        className="w-full max-w-md divide-y rounded-2xl border"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
      >
        {PREVIEW_ROWS.map((row) => (
          <div
            key={row.id}
            data-preview-row={row.id}
            className="flex cursor-pointer items-center justify-between px-5 py-4 transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{row.title}</div>
              <div className="text-xs" style={{ color: 'var(--text-subtle)' }}>{row.meta}</div>
            </div>
            <ArrowUpRight className="h-4 w-4" style={{ color: activeRow === row.id ? primaryColor : 'var(--text-subtle)' }} />
          </div>
        ))}
      </div>

      <div
        ref={cardRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 w-36 overflow-hidden rounded-xl border p-2 shadow-lg will-change-transform"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: secondaryColor, opacity: 0 }}
      >
        <div
          className="flex h-20 w-full items-center justify-center rounded-lg text-white"
          style={{ background: current.gradient }}
        >
          <Sparkles className="h-6 w-6 opacity-90" />
        </div>
        <div className="mt-1.5 truncate text-[11px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {current.title}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   11. PARTICLE CURSOR TRAIL (Canvas object-pooled engine)
   ========================================================================= */
export interface ParticleCursorTrailLiveProps extends BaseCursorProps {
  particleCount: number;
  particleSize: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export function ParticleCursorTrailLive({
  primaryColor,
  secondaryColor,
  particleCount,
  particleSize,
  effectOpacity,
}: ParticleCursorTrailLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxParticles = Math.max(12, Math.min(120, Math.round(particleCount * 3)));
    const pool: Particle[] = [];
    let rafId = 0;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
    };
    resize();

    const spawn = (x: number, y: number) => {
      const emit = Math.max(1, Math.min(5, Math.round(particleCount / 10)));
      for (let i = 0; i < emit; i++) {
        if (pool.length >= maxParticles) pool.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.6 + Math.random() * 2.1;
        pool.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          life: 1,
          maxLife: 0.018 + Math.random() * 0.02,
          color: Math.random() > 0.5 ? primaryColor : secondaryColor,
        });
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = pool.length - 1; i >= 0; i--) {
        const p = pool[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.maxLife;
        if (p.life <= 0) {
          pool.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life * effectOpacity);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.2, particleSize * p.life), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      spawn(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onLeave = () => {
      // Existing particles naturally fade out without spawning more
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, [primaryColor, secondaryColor, particleCount, particleSize, effectOpacity]);

  return (
    <div
      ref={stageRef}
      data-cursor-stage="particle-cursor-trail"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-8"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <div
        className="pointer-events-none relative z-10 rounded-2xl border px-6 py-4 text-center"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
      >
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          HTML5 Canvas Particle Burst
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-subtle)' }}>
          Bounded particle budget • auto-fades when idle or leaving stage.
        </p>
      </div>
    </div>
  );
}

/* =========================================================================
   12. INTERACTIVE HOVER CURSOR
   ========================================================================= */
export interface InteractiveHoverCursorLiveProps extends BaseCursorProps {
  cursorSize: number;
  followSmoothing: number;
}

type HoverMode = 'default' | 'view' | 'drag' | 'action';

export function InteractiveHoverCursorLive({
  primaryColor,
  secondaryColor,
  cursorSize,
  followSmoothing,
  effectOpacity,
}: InteractiveHoverCursorLiveProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<HoverMode>('default');

  useEffect(() => {
    const stage = stageRef.current;
    const badge = badgeRef.current;
    if (!stage || !badge) return;

    const ptr = { x: 0, y: 0, bx: 0, by: 0, visible: false, mode: 'default' as HoverMode };
    const ease = Math.max(0.08, Math.min(0.4, followSmoothing));
    let rafId = 0;

    const tick = () => {
      ptr.bx += (ptr.x - ptr.bx) * ease;
      ptr.by += (ptr.y - ptr.by) * ease;
      badge.style.transform = `translate3d(${ptr.bx}px, ${ptr.by}px, 0) translate(-50%, -50%)`;
      badge.style.opacity = ptr.visible ? String(effectOpacity) : '0';
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      if (!ptr.visible) {
        ptr.bx = ptr.x;
        ptr.by = ptr.y;
        ptr.visible = true;
      }
      const zone = (e.target as HTMLElement | null)?.closest('[data-hover-mode]') as HTMLElement | null;
      const nextMode = (zone?.dataset.hoverMode as HoverMode) || 'default';
      if (nextMode !== ptr.mode) {
        ptr.mode = nextMode;
        setMode(nextMode);
      }
    };

    const onLeave = () => {
      ptr.visible = false;
      ptr.mode = 'default';
      setMode('default');
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [followSmoothing, effectOpacity]);

  const isExpanded = mode !== 'default';

  return (
    <div
      ref={stageRef}
      data-cursor-stage="interactive-hover-cursor"
      className="relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden p-6 sm:p-8"
    >
      <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { mode: 'view', title: 'Gallery Tile', desc: 'Arrow morph state' },
          { mode: 'drag', title: 'Carousel Zone', desc: 'Horizontal drag state' },
          { mode: 'action', title: 'CTA Card', desc: 'Action pulse state' },
        ].map((z) => (
          <div
            key={z.mode}
            data-hover-mode={z.mode}
            className="flex h-28 flex-col items-center justify-center rounded-2xl border p-4 text-center"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{z.title}</div>
            <div className="mt-1 text-[11px]" style={{ color: 'var(--text-subtle)' }}>{z.desc}</div>
          </div>
        ))}
      </div>

      <div
        ref={badgeRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 flex items-center justify-center gap-1 rounded-full text-[11px] font-semibold text-white shadow-md transition-[width,height,background-color] duration-150 will-change-transform"
        style={{
          width: isExpanded ? `${Math.max(66, cursorSize * 2.4)}px` : `${Math.max(14, cursorSize * 0.6)}px`,
          height: isExpanded ? '34px' : `${Math.max(14, cursorSize * 0.6)}px`,
          opacity: 0,
          background:
            mode === 'drag'
              ? secondaryColor
              : mode === 'action'
                ? '#10b981'
                : primaryColor,
        }}
      >
        {mode === 'view' && (<><ArrowUpRight className="h-3.5 w-3.5" /> View</>)}
        {mode === 'drag' && (<><MoveHorizontal className="h-3.5 w-3.5" /> Drag</>)}
        {mode === 'action' && (<><Sparkles className="h-3.5 w-3.5" /> Go</>)}
      </div>
    </div>
  );
}
