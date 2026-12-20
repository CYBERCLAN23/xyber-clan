import { useEffect, useRef, useState } from 'react';
import { isHolidaySeason } from '../utils/festive';
import { createLedges } from './snowLedges';

/**
 * Festive snowfall (active only in the holiday season, see utils/festive).
 *
 * Real six-armed snowflakes on one canvas, in three depths: tiny far flakes
 * drift slowly, near crystals are larger, faster and turn as they fall, and
 * a slow gust sways the whole field. Each crystal is drawn once into a small
 * sprite, so a frame is only image copies. White on dark grounds, brand blue
 * and cyan on paper. Never intercepts clicks, pauses when the tab is hidden,
 * and is off for reduced motion.
 *
 * Snow settles and piles up on buttons; a press shakes it off, and some
 * buttons are frozen (see snowLedges).
 */
const COUNT_DESKTOP = 28;
const COUNT_MOBILE = 14;
const SPRITE = 64; // sprite size in px, drawn scaled down

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One arm of a crystal, drawn along +y; `branches` are [position, length] pairs. */
function arm(ctx, len, branches) {
  ctx.moveTo(0, 0);
  ctx.lineTo(0, len);
  for (const [at, size] of branches) {
    const y = len * at;
    const b = len * size;
    ctx.moveTo(0, y);
    ctx.lineTo(b * 0.87, y + b * 0.5);
    ctx.moveTo(0, y);
    ctx.lineTo(-b * 0.87, y + b * 0.5);
  }
}

// Three crystal shapes: a branched dendrite, a fern-like star, and a plate.
const SHAPES = [
  { width: 3.4, branches: [[0.38, 0.32], [0.66, 0.22]], hub: 0 },
  { width: 3, branches: [[0.3, 0.26], [0.52, 0.3], [0.74, 0.18]], hub: 0 },
  { width: 3.8, branches: [[0.55, 0.28]], hub: 0.3 },
];

function makeSprite(shape, rgb) {
  const c = document.createElement('canvas');
  c.width = SPRITE;
  c.height = SPRITE;
  const ctx = c.getContext('2d');
  const len = SPRITE / 2 - 4;
  ctx.translate(SPRITE / 2, SPRITE / 2);
  ctx.strokeStyle = `rgb(${rgb})`;
  ctx.fillStyle = `rgb(${rgb})`;
  ctx.lineWidth = shape.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    arm(ctx, len, shape.branches);
    ctx.restore();
  }
  ctx.stroke();
  if (shape.hub) {
    // Hexagonal plate at the centre.
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      ctx.lineTo(Math.cos(a) * len * shape.hub, Math.sin(a) * len * shape.hub);
    }
    ctx.closePath();
    ctx.fill();
  }
  return c;
}

export default function Snowfall() {
  const canvasRef = useRef(null);
  const [enabled] = useState(() => isHolidaySeason() && !reduced());

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    // Crystal sprites per theme and tone, built on first use.
    const TONES = { dark: ['255,255,255', '200,240,246'], light: ['39,133,183', '34,196,210'] };
    const sprites = {};
    const spritesFor = (theme) => {
      if (!sprites[theme]) sprites[theme] = TONES[theme].map((rgb) => SHAPES.map((s) => makeSprite(s, rgb)));
      return sprites[theme];
    };

    let w = 0;
    let h = 0;
    let flakes = [];
    let raf = 0;
    let last = 0;
    const ledges = createLedges();

    const make = (initial) => {
      const depth = Math.random(); // 0 = far, 1 = near
      const far = depth < 0.45;
      const size = far ? 1.2 + Math.random() * 1.6 : 9 + depth * 18; // px
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : -size - Math.random() * 40,
        size,
        far,
        speed: far ? 14 + Math.random() * 14 : 26 + depth * 46, // px per second
        sway: far ? 4 + Math.random() * 8 : 10 + depth * 22,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * (0.4 + depth * 1.2), // rad per second
        shape: Math.floor(Math.random() * SHAPES.length),
        tone: Math.random() < 0.7 ? 0 : 1,
        alpha: far ? 0.3 + Math.random() * 0.3 : 0.55 + depth * 0.4,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? COUNT_MOBILE : COUNT_DESKTOP;
      if (flakes.length !== count) flakes = Array.from({ length: count }, () => make(true));
    };

    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      const dark = document.documentElement.classList.contains('dark');
      const set = spritesFor(dark ? 'dark' : 'light');
      const dim = dark ? 1 : 0.75;
      // A slow gust that comes and goes; near flakes feel it more.
      const gust = Math.sin(t / 5200) * 0.6 + Math.sin(t / 1900) * 0.25;

      ledges.update(t, h);
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ledges.drawLedges(ctx, dark, dt);

      for (const f of flakes) {
        const prevY = f.y;
        f.y += f.speed * dt;
        f.phase += dt * (f.far ? 0.5 : 0.9);
        f.x += gust * (f.far ? 6 : 18) * dt;
        f.rot += f.spin * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y > h + f.size) Object.assign(f, make(false));
        // A crystal that reaches a button settles there instead of falling on.
        else if (ledges.tryLand(x, f.y, prevY, f.size)) {
          Object.assign(f, make(false));
          continue;
        }
        if (f.x < -40) f.x += w + 80;
        else if (f.x > w + 40) f.x -= w + 80;

        ctx.globalAlpha = f.alpha * dim;
        if (f.far) {
          // Far away, a flake is just a soft speck.
          ctx.fillStyle = dark ? '#fff' : `rgb(${TONES.light[f.tone]})`;
          ctx.beginPath();
          ctx.arc(x, f.y, f.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const s = f.size;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.translate(x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(set[f.tone][f.shape], -s / 2, -s / 2, s, s);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
      ctx.globalAlpha = 1;
      ledges.drawParticles(ctx, dark, dt);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(draw);
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };

    resize();
    start();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      ledges.destroy();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[40] select-none"
      style={{ pointerEvents: 'none' }}
    />
  );
}
