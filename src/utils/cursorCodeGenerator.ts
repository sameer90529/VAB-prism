import type { CodeFormat, ComponentItem, CustomizationState } from '../types/component';
import { generateCursorReactCode } from './cursorReactSpecs';

function escJs(v: string) {
  return v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '').replace(/\n/g, '\\n');
}

function escHtml(v: string) {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function toPascal(slug: string) {
  return slug
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

function wrapHtml(title: string, styles: string, body: string, script: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)} — VAB PRISM</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f6f7fb; font-family: Inter, system-ui, -apple-system, sans-serif; color: #0f1115; padding: 20px; }
    .stage { position: relative; width: min(94vw, 680px); min-height: 360px; border-radius: 20px; border: 1px solid #e2e5ec; background: #ffffff; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 28px; box-shadow: 0 8px 28px rgba(15,17,21,0.06); }
    .hint { position: absolute; bottom: 12px; font-size: 11px; color: #808796; pointer-events: none; }
    ${styles}
  </style>
</head>
<body>
  <div class="stage" id="stage">
    ${body}
    <span class="hint">Move your cursor inside this stage to test ${escHtml(title)}.</span>
  </div>
  <script>
    (function () {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const touchOnly = window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches;
      if (reduced || touchOnly) return;
      ${script}
    })();
  </script>
</body>
</html>
`;
}

export function generateCursorCode(
  item: ComponentItem,
  format: CodeFormat,
  s: CustomizationState
): { code: string; filename: string; language: string } | null {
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
  const label = s.cursorLabel ?? 'Explore';
  const pCount = s.particleCount ?? 22;
  const pSize = s.particleSize ?? 6;
  const name = toPascal(item.slug);

  if (format === 'html') {
    const htmlSpecs: Record<string, { styles: string; body: string; script: string }> = {
      'custom-cursor': {
        styles: `
    .stage { cursor: none; }
    .btn { padding: 10px 20px; border-radius: 12px; border: 1px solid #e2e5ec; background: #fff; font-weight: 600; font-size: 14px; cursor: none; }
    .btn.primary { border: none; color: #fff; background: linear-gradient(135deg, ${p}, ${sec}); }
    .cursor { position: absolute; left: 0; top: 0; width: ${size}px; height: ${size}px; border-radius: ${shape === 'square' ? '6px' : shape === 'diamond' ? '4px' : '9999px'}; background: ${shape === 'ring' ? 'transparent' : p}; border: 2px solid ${shape === 'ring' ? p : sec}; pointer-events: none; opacity: 0; }`,
        body: `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><button class="btn primary" data-target>Primary Action</button><button class="btn" data-target>Hover Target</button></div><div class="cursor" id="cursor"></div>`,
        script: `const stage = document.getElementById('stage'), el = document.getElementById('cursor');
      const st = { x:0, y:0, tx:0, ty:0, vis:false, hover:false, down:false };
      let raf = 0;
      const tick = () => {
        st.x += (st.tx - st.x) * ${smooth}; st.y += (st.ty - st.y) * ${smooth};
        const sc = st.down ? 0.78 : st.hover ? ${hoverScale} : 1;
        el.style.transform = 'translate3d(' + st.x + 'px,' + st.y + 'px,0) translate(-50%,-50%) scale(' + sc + ') rotate(${shape === 'diamond' ? '45deg' : '0deg'})';
        el.style.opacity = st.vis ? '${opacity}' : '0';
        raf = requestAnimationFrame(tick);
      };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); st.tx = e.clientX - r.left; st.ty = e.clientY - r.top; if (!st.vis) { st.x = st.tx; st.y = st.ty; st.vis = true; } st.hover = !!e.target.closest('[data-target]'); });
      stage.addEventListener('pointerleave', () => { st.vis = false; st.hover = false; st.down = false; });
      stage.addEventListener('pointerdown', () => { st.down = true; });
      stage.addEventListener('pointerup', () => { st.down = false; });
      raf = requestAnimationFrame(tick);
      window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));`,
      },
      'magnetic-cursor': {
        styles: `.btn { padding: 12px 22px; border-radius: 14px; border: 1px solid #e2e5ec; background: #fff; font-weight: 600; cursor: pointer; }
    .btn.primary { border: none; color: #fff; background: linear-gradient(135deg, ${p}, ${sec}); }`,
        body: `<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center"><button class="btn primary" data-mag>Explore UI</button><button class="btn" data-mag>Components</button><button class="btn" data-mag>Launch</button></div>`,
        script: `const stage = document.getElementById('stage');
      const btns = Array.from(stage.querySelectorAll('[data-mag]'));
      const pos = btns.map(() => ({ x: 0, y: 0 }));
      const ptr = { x: 0, y: 0, on: false };
      let raf = 0;
      const tick = () => {
        const sr = stage.getBoundingClientRect();
        btns.forEach((b, i) => {
          let tx = 0, ty = 0;
          if (ptr.on) {
            const br = b.getBoundingClientRect();
            const cx = br.left - sr.left + br.width/2 - pos[i].x;
            const cy = br.top - sr.top + br.height/2 - pos[i].y;
            const dx = ptr.x - cx, dy = ptr.y - cy, d = Math.hypot(dx, dy);
            if (d < ${radius}) { const pull = (1 - d/${radius}) * ${strength}; tx = dx * pull; ty = dy * pull; }
          }
          pos[i].x += (tx - pos[i].x) * ${smooth}; pos[i].y += (ty - pos[i].y) * ${smooth};
          b.style.transform = 'translate3d(' + pos[i].x.toFixed(2) + 'px,' + pos[i].y.toFixed(2) + 'px,0)';
        });
        raf = requestAnimationFrame(tick);
      };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.on = true; });
      stage.addEventListener('pointerleave', () => { ptr.on = false; });
      raf = requestAnimationFrame(tick);`,
      },
      'cursor-trail': {
        styles: `.dot { position: absolute; left: 0; top: 0; width: ${size}px; height: ${size}px; border-radius: 9999px; pointer-events: none; opacity: 0; }`,
        body: `<strong style="z-index:2;pointer-events:none">Sweep your pointer across this stage</strong>`,
        script: `const stage = document.getElementById('stage'), N = ${trailLen};
      const pts = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
      const els = pts.map((_, i) => { const d = document.createElement('span'); d.className = 'dot'; d.style.background = i % 2 === 0 ? '${p}' : '${sec}'; stage.appendChild(d); return d; });
      const ptr = { x: 0, y: 0, on: false };
      let raf = 0;
      const tick = () => {
        if (ptr.on) { pts[0].x += (ptr.x - pts[0].x) * 0.55; pts[0].y += (ptr.y - pts[0].y) * 0.55; for (let i=1;i<N;i++){ pts[i].x += (pts[i-1].x - pts[i].x) * ${smooth}; pts[i].y += (pts[i-1].y - pts[i].y) * ${smooth}; } }
        els.forEach((d, i) => { const r = 1 - i/N; d.style.transform = 'translate3d(' + pts[i].x + 'px,' + pts[i].y + 'px,0) translate(-50%,-50%) scale(' + (0.25 + r * 0.75).toFixed(2) + ')'; d.style.opacity = ptr.on ? (r * ${opacity}).toFixed(2) : '0'; });
        raf = requestAnimationFrame(tick);
      };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.on) { pts.forEach(pt => { pt.x = ptr.x; pt.y = ptr.y; }); ptr.on = true; } });
      stage.addEventListener('pointerleave', () => { ptr.on = false; });
      raf = requestAnimationFrame(tick);`,
      },
      'spotlight-cursor': {
        styles: `.spot { position: absolute; inset: 0; pointer-events: none; opacity: var(--o, 0); filter: blur(${spotBlur}px); background: radial-gradient(${spotRadius}px circle at var(--x,50%) var(--y,50%), ${p}55, ${sec}22 45%, transparent 72%); transition: opacity 200ms; }
    .cards { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 560px; }
    .card { padding: 16px; border-radius: 14px; border: 1px solid #e2e5ec; background: rgba(255,255,255,0.9); font-size: 13px; }`,
        body: `<div class="spot"></div><div class="cards"><div class="card"><strong>Zero Rerenders</strong><p style="color:#5f6675">CSS vars updated via rAF.</p></div><div class="card"><strong>Theme Ready</strong><p style="color:#5f6675">Works on light &amp; dark surfaces.</p></div><div class="card"><strong>Scoped Glow</strong><p style="color:#5f6675">Contained cleanly inside stage.</p></div></div>`,
        script: `const stage = document.getElementById('stage');
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); stage.style.setProperty('--x', (e.clientX - r.left) + 'px'); stage.style.setProperty('--y', (e.clientY - r.top) + 'px'); stage.style.setProperty('--o', '${opacity}'); });
      stage.addEventListener('pointerleave', () => stage.style.setProperty('--o', '0'));`,
      },
      'circle-following-cursor': {
        styles: `.btn { padding: 10px 22px; border-radius: 9999px; border: 1px solid #e2e5ec; background: #fff; font-weight: 600; cursor: pointer; }
    .ring { position: absolute; left: 0; top: 0; width: ${size}px; height: ${size}px; border-radius: 9999px; border: ${strokeW}px solid ${p}; pointer-events: none; opacity: 0; }
    .dot { position: absolute; left: 0; top: 0; width: 8px; height: 8px; border-radius: 9999px; background: ${sec}; pointer-events: none; opacity: 0; }`,
        body: `<button class="btn" data-ring>Hover to Expand Ring</button><div class="ring" id="ring"></div><span class="dot" id="dot"></span>`,
        script: `const stage = document.getElementById('stage'), ring = document.getElementById('ring'), dot = document.getElementById('dot');
      const ptr = { x:0, y:0, rx:0, ry:0, vis:false, hover:false };
      const tick = () => { ptr.rx += (ptr.x - ptr.rx) * ${smooth}; ptr.ry += (ptr.y - ptr.ry) * ${smooth}; ring.style.transform = 'translate3d(' + ptr.rx + 'px,' + ptr.ry + 'px,0) translate(-50%,-50%) scale(' + (ptr.hover ? ${hoverScale} : 1) + ')'; ring.style.opacity = ptr.vis ? '${opacity}' : '0'; dot.style.transform = 'translate3d(' + ptr.x + 'px,' + ptr.y + 'px,0) translate(-50%,-50%)'; dot.style.opacity = ptr.vis ? '1' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.rx = ptr.x; ptr.ry = ptr.y; ptr.vis = true; } ptr.hover = !!e.target.closest('[data-ring]'); });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; ptr.hover = false; });
      requestAnimationFrame(tick);`,
      },
      'smooth-following-cursor': {
        styles: `.follower { position: absolute; left: 0; top: 0; width: ${size}px; height: ${size}px; border-radius: ${shape === 'square' ? '6px' : shape === 'diamond' ? '4px' : '9999px'}; background: ${shape === 'ring' ? 'transparent' : `linear-gradient(135deg, ${p}, ${sec})`}; border: ${shape === 'ring' ? `2px solid ${p}` : 'none'}; pointer-events: none; opacity: 0; }`,
        body: `<strong style="z-index:2;pointer-events:none">Move fast to see velocity stretch</strong><div class="follower" id="f"></div>`,
        script: `const stage = document.getElementById('stage'), el = document.getElementById('f');
      const ptr = { x:0, y:0, fx:0, fy:0, vis:false };
      const tick = () => { const dx = ptr.x - ptr.fx, dy = ptr.y - ptr.fy; ptr.fx += dx * ${smooth}; ptr.fy += dy * ${smooth}; const s = 1 + Math.min(35, Math.hypot(dx, dy)) * 0.012; const ang = (Math.atan2(dy, dx) * 180) / Math.PI; el.style.transform = 'translate3d(' + ptr.fx + 'px,' + ptr.fy + 'px,0) translate(-50%,-50%) rotate(' + ang.toFixed(1) + 'deg) scale(' + s.toFixed(2) + ',' + (1/Math.sqrt(s)).toFixed(2) + ')'; el.style.opacity = ptr.vis ? '${opacity}' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.fx = ptr.x; ptr.fy = ptr.y; ptr.vis = true; } });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; });
      requestAnimationFrame(tick);`,
      },
      'cursor-glow-effect': {
        styles: `.glow { position: absolute; left: 0; top: 0; width: ${Math.round(spotRadius * 1.4)}px; height: ${Math.round(spotRadius * 1.4)}px; border-radius: 9999px; filter: blur(${spotBlur}px); background: radial-gradient(circle, ${p}, ${sec}66 45%, transparent 72%); pointer-events: none; opacity: 0; }`,
        body: `<div class="glow" id="g"></div><div style="position:relative;z-index:2;padding:18px 26px;border-radius:16px;border:1px solid #e2e5ec;background:rgba(255,255,255,0.9);font-weight:600">Ambient Pointer Aura</div>`,
        script: `const stage = document.getElementById('stage'), el = document.getElementById('g');
      const ptr = { x:0, y:0, gx:0, gy:0, vis:false };
      const tick = () => { ptr.gx += (ptr.x - ptr.gx) * ${smooth}; ptr.gy += (ptr.y - ptr.gy) * ${smooth}; el.style.transform = 'translate3d(' + ptr.gx + 'px,' + ptr.gy + 'px,0) translate(-50%,-50%)'; el.style.opacity = ptr.vis ? '${opacity}' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.gx = ptr.x; ptr.gy = ptr.y; ptr.vis = true; } });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; });
      requestAnimationFrame(tick);`,
      },
      'text-following-cursor': {
        styles: `.tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 520px; }
    .tile { height: 104px; border-radius: 14px; border: 1px solid #e2e5ec; display: grid; place-items: center; font-weight: 600; font-size: 13px; background: #fff; }
    .pill { position: absolute; left: 0; top: 0; padding: 6px 14px; border-radius: 9999px; background: linear-gradient(135deg, ${p}, ${sec}); color: #fff; font-size: 12px; font-weight: 600; pointer-events: none; opacity: 0; }`,
        body: `<div class="tiles"><div class="tile" data-label="View">Case Study</div><div class="tile" data-label="Explore">Design System</div><div class="tile" data-label="Open">Live Demo</div></div><div class="pill" id="pill">${escHtml(label)}</div>`,
        script: `const stage = document.getElementById('stage'), pill = document.getElementById('pill');
      const ptr = { x:0, y:0, px:0, py:0, vis:false };
      const tick = () => { ptr.px += (ptr.x - ptr.px) * ${smooth}; ptr.py += (ptr.y - ptr.py) * ${smooth}; pill.style.transform = 'translate3d(' + (ptr.px + 14) + 'px,' + (ptr.py + 14) + 'px,0)'; pill.style.opacity = ptr.vis ? '${opacity}' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = Math.min(r.width-96, Math.max(8, e.clientX - r.left)); ptr.y = Math.min(r.height-44, Math.max(8, e.clientY - r.top)); if (!ptr.vis) { ptr.px = ptr.x; ptr.py = ptr.y; ptr.vis = true; } const z = e.target.closest('[data-label]'); pill.textContent = z ? z.dataset.label : '${escJs(label)}'; });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; pill.textContent = '${escJs(label)}'; });
      requestAnimationFrame(tick);`,
      },
      'cursor-scale-on-hover': {
        styles: `.tile { padding: 14px 20px; border-radius: 14px; border: 1px solid #e2e5ec; background: #fff; font-weight: 600; font-size: 13px; }
    .dot { position: absolute; left: 0; top: 0; width: ${size}px; height: ${size}px; border-radius: 9999px; border: 2px solid ${p}; background: ${p}; pointer-events: none; opacity: 0; transition: background 150ms, border-color 150ms; }`,
        body: `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><div class="tile" data-scale>Design Tokens</div><div class="tile" data-scale>Motion Curves</div><div class="tile" data-scale>React Exports</div></div><div class="dot" id="dot"></div>`,
        script: `const stage = document.getElementById('stage'), dot = document.getElementById('dot');
      const ptr = { x:0, y:0, dx:0, dy:0, vis:false, hover:false };
      const tick = () => { ptr.dx += (ptr.x - ptr.dx) * ${smooth}; ptr.dy += (ptr.y - ptr.dy) * ${smooth}; dot.style.transform = 'translate3d(' + ptr.dx + 'px,' + ptr.dy + 'px,0) translate(-50%,-50%) scale(' + (ptr.hover ? ${hoverScale} : 1) + ')'; dot.style.opacity = ptr.vis ? '${opacity}' : '0'; dot.style.background = ptr.hover ? '${p}26' : '${p}'; dot.style.borderColor = ptr.hover ? '${sec}' : '${p}'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.dx = ptr.x; ptr.dy = ptr.y; ptr.vis = true; } ptr.hover = !!e.target.closest('[data-scale]'); });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; ptr.hover = false; });
      requestAnimationFrame(tick);`,
      },
      'cursor-image-effect': {
        styles: `.list { width: 100%; max-width: 420px; border: 1px solid #e2e5ec; border-radius: 16px; overflow: hidden; }
    .row { padding: 14px 18px; border-bottom: 1px solid #ebedf2; font-weight: 600; font-size: 14px; cursor: pointer; }
    .row:last-child { border-bottom: none; }
    .preview { position: absolute; left: 0; top: 0; width: 144px; padding: 8px; border-radius: 12px; border: 1px solid ${sec}; background: #fff; box-shadow: 0 12px 28px rgba(0,0,0,0.12); pointer-events: none; opacity: 0; }
    .thumb { height: 76px; border-radius: 8px; background: linear-gradient(135deg, ${p}, ${sec}); }`,
        body: `<div class="list"><div class="row" data-title="Analytics Dashboard" data-grad="linear-gradient(135deg,#6d4aff,#2563eb)">Analytics Dashboard</div><div class="row" data-title="Interactive Motion" data-grad="linear-gradient(135deg,#0ea5e9,#6366f1)">Interactive Motion</div><div class="row" data-title="Design Token Engine" data-grad="linear-gradient(135deg,#8b5cf6,#ec4899)">Design Token Engine</div></div><div class="preview" id="card"><div class="thumb" id="thumb"></div><div id="ct" style="margin-top:6px;font-size:11px;font-weight:600"></div></div>`,
        script: `const stage = document.getElementById('stage'), card = document.getElementById('card'), thumb = document.getElementById('thumb'), ct = document.getElementById('ct');
      const ptr = { x:0, y:0, cx:0, cy:0, vis:false };
      const tick = () => { const dx = ptr.x - ptr.cx; ptr.cx += dx * ${smooth}; ptr.cy += (ptr.y - ptr.cy) * ${smooth}; card.style.transform = 'translate3d(' + (ptr.cx+16) + 'px,' + (ptr.cy-44) + 'px,0) rotate(' + Math.max(-10, Math.min(10, dx*0.2)).toFixed(1) + 'deg)'; card.style.opacity = ptr.vis ? '${opacity}' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; const row = e.target.closest('[data-title]'); if (row) { thumb.style.background = row.dataset.grad; ct.textContent = row.dataset.title; if (!ptr.vis) { ptr.cx = ptr.x; ptr.cy = ptr.y; ptr.vis = true; } } else { ptr.vis = false; } });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; });
      requestAnimationFrame(tick);`,
      },
      'particle-cursor-trail': {
        styles: `canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }`,
        body: `<canvas id="c"></canvas><strong style="position:relative;z-index:2;pointer-events:none">Move pointer to emit particles</strong>`,
        script: `const stage = document.getElementById('stage'), canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
      const resize = () => { const r = stage.getBoundingClientRect(); canvas.width = r.width; canvas.height = r.height; };
      resize(); window.addEventListener('resize', resize);
      const pool = [], max = ${Math.min(120, pCount * 3)};
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; for (let i=0;i<Math.max(1,Math.round(${pCount}/10));i++) { if (pool.length>=max) pool.shift(); const a = Math.random()*Math.PI*2, sp = 0.6+Math.random()*2; pool.push({ x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp - 0.3, life: 1, color: Math.random()>0.5 ? '${p}' : '${sec}' }); } });
      const tick = () => { ctx.clearRect(0,0,canvas.width,canvas.height); for (let i=pool.length-1;i>=0;i--) { const pt = pool[i]; pt.x+=pt.vx; pt.y+=pt.vy; pt.life-=0.022; if (pt.life<=0) { pool.splice(i,1); continue; } ctx.globalAlpha = pt.life * ${opacity}; ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(1.2, ${pSize}*pt.life), 0, Math.PI*2); ctx.fill(); } ctx.globalAlpha = 1; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);`,
      },
      'interactive-hover-cursor': {
        styles: `.zones { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 520px; }
    .zone { height: 104px; border-radius: 14px; border: 1px solid #e2e5ec; background: #fff; display: grid; place-items: center; font-weight: 600; font-size: 13px; }
    .badge { position: absolute; left: 0; top: 0; min-width: 18px; height: 18px; border-radius: 9999px; background: ${p}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; pointer-events: none; opacity: 0; transition: padding 150ms, background 150ms; }`,
        body: `<div class="zones"><div class="zone" data-mode="View">Gallery Tile</div><div class="zone" data-mode="Drag">Carousel Zone</div><div class="zone" data-mode="Go">CTA Card</div></div><div class="badge" id="badge"></div>`,
        script: `const stage = document.getElementById('stage'), badge = document.getElementById('badge');
      const ptr = { x:0, y:0, bx:0, by:0, vis:false };
      const tick = () => { ptr.bx += (ptr.x - ptr.bx) * ${smooth}; ptr.by += (ptr.y - ptr.by) * ${smooth}; badge.style.transform = 'translate3d(' + ptr.bx + 'px,' + ptr.by + 'px,0) translate(-50%,-50%)'; badge.style.opacity = ptr.vis ? '${opacity}' : '0'; requestAnimationFrame(tick); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (!ptr.vis) { ptr.bx = ptr.x; ptr.by = ptr.y; ptr.vis = true; } const z = e.target.closest('[data-mode]'); const m = z ? z.dataset.mode : ''; badge.textContent = m; badge.style.padding = m ? '6px 14px' : '0'; badge.style.background = m === 'Drag' ? '${sec}' : m === 'Go' ? '#10b981' : '${p}'; });
      stage.addEventListener('pointerleave', () => { ptr.vis = false; badge.textContent = ''; });
      requestAnimationFrame(tick);`,
      },
    };
    const spec = htmlSpecs[item.slug];
    if (!spec) return null;
    return {
      code: wrapHtml(item.name, spec.styles, spec.body, spec.script),
      filename: `${item.slug}.html`,
      language: 'html',
    };
  }

  const reactCode = generateCursorReactCode(item.slug, item.name, s);
  return { code: reactCode, filename: `${name}.tsx`, language: 'tsx' };
}
