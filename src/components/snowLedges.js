/**
 * Snow that settles on buttons, for the festive snowfall canvas.
 *
 * Every element marked `data-snow-ledge` (the site's pill buttons) is a ledge:
 * crystals that reach its top land there, and a fine fall keeps adding to every
 * button on screen, so the piles grow thick within half a minute. A pile drapes
 * over the pill's rounded ends and follows the button as it moves or scrolls.
 *
 * Some buttons are frozen: frost in the corners (CSS, keyed off `data-frozen`) and
 * icicles hanging from the underside. Pressing a button shakes it: the pile breaks
 * into clumps that hop off and fall, the icicles snap and drop, and the frost thaws.
 *
 * Everything is drawn on the snowfall canvas, so nothing here touches layout; the
 * only DOM writes are the `data-frozen` attribute and its removal.
 */

const STEP = 3; // px per pile column
const SCAN_MS = 900; // how often to look for new buttons
const FROZEN_SHARE = 0.4;
const GRAVITY = 1500; // px/s², for clumps and icicles knocked off by a press
const FINE_FALL = 0.07; // fine snow landing on a button, per px of width per second

const rand = (a, b) => a + Math.random() * (b - a);

/** How deep snow may drift at column i: uneven, so a pile has mounds and dips, never a slab. */
const drift = (pile, i) =>
  0.55 + 0.45 * (0.5 + 0.5 * (0.6 * Math.sin(i * 0.19 + pile.p1) + 0.4 * Math.sin(i * 0.47 + pile.p2)));

/** Pill geometry at `x`: where the top and bottom edges are, and how much snow the top can hold there. */
function pillAt(x, r) {
  const R = r.height / 2;
  let d = 0;
  if (x < r.left + R) d = r.left + R - x;
  else if (x > r.right - R) d = x - (r.right - R);
  if (d >= R) return { top: r.top + R, bottom: r.bottom - R, hold: 0 };
  const t = d / R;
  const dip = R - Math.sqrt(R * R - d * d);
  return { top: r.top + dip, bottom: r.bottom - dip, hold: Math.max(0, 1 - t * t * 1.15) };
}

/** The deepest a pile gets: generous, so it reads from across the room. */
const maxFor = (r) => Math.min(17, r.height * 0.34);

function makeIcicles(r) {
  const inset = r.height * 0.55;
  const span = Math.max(10, r.width - inset * 2);
  const count = Math.max(3, Math.min(14, Math.round(span / 30)));
  return Array.from({ length: count }, (_, i) => ({
    at: (inset + (span * (i + 0.5)) / count + rand(-5, 5)) / r.width,
    len: rand(9, 24) * (i % 3 === 1 ? 0.55 : 1),
    w: rand(3.5, 6.5),
    delay: rand(0, 1.2),
  }));
}

/** A tapered icicle hanging from (x, y), with a bright core so it reads as ice. */
function drawIcicle(ctx, x, y, w, len, c) {
  if (len < 0.5) return;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.3, y + len * 0.55, x, y + len);
  ctx.quadraticCurveTo(x + w * 0.3, y + len * 0.55, x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = c.ice;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.iceEdge;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.12, y + 1);
  ctx.lineTo(x - w * 0.04, y + len * 0.6);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.stroke();
}

const COLOURS = {
  dark: {
    snow: '#ffffff',
    shade: 'rgba(150, 200, 225, 0.45)',
    edge: 'rgba(190, 228, 245, 0.7)',
    shadow: 'rgba(0, 10, 30, 0.45)',
    ice: 'rgba(205, 240, 252, 0.9)',
    iceEdge: 'rgba(255, 255, 255, 0.75)',
  },
  light: {
    snow: '#ffffff',
    shade: 'rgba(39, 133, 183, 0.24)',
    edge: 'rgba(39, 133, 183, 0.7)',
    shadow: 'rgba(20, 70, 100, 0.4)',
    ice: 'rgba(190, 230, 245, 0.95)',
    iceEdge: 'rgba(39, 133, 183, 0.65)',
  },
};

export function createLedges() {
  /** @type {Map<Element, {frozen: boolean, born: number, rect: DOMRect|null, cols: Float32Array|null, icicles: object[]|null, p1: number, p2: number}>} */
  const ledges = new Map();
  let particles = [];
  let lastScan = -Infinity;
  let clock = 0;
  let viewH = 0;

  const register = (el) => {
    if (ledges.has(el)) return;
    const frozen = Math.random() < FROZEN_SHARE;
    if (frozen) el.setAttribute('data-frozen', '');
    ledges.set(el, { frozen, born: clock, rect: null, cols: null, icicles: null, p1: rand(0, 6.3), p2: rand(0, 6.3) });
  };

  /** Size the pile to the button; keep what has settled when it only moves or resizes. */
  const fit = (l, r) => {
    l.rect = r;
    const n = Math.max(4, Math.ceil(r.width / STEP));
    if (l.cols && l.cols.length === n) return;
    const old = l.cols;
    l.cols = new Float32Array(n);
    const maxH = maxFor(r);
    for (let i = 0; i < n; i += 1) {
      const { hold } = pillAt(r.left + (i + 0.5) * STEP, r);
      // Already snowed on: a third of a full pile.
      l.cols[i] = old ? old[Math.min(old.length - 1, Math.floor((i * old.length) / n))] : hold * maxH * drift(l, i) * 0.38;
    }
    if (l.frozen) l.icicles = makeIcicles(r);
  };

  /** Find the buttons on screen this frame. */
  const update = (t, h) => {
    clock = t / 1000;
    viewH = h;
    if (t - lastScan > SCAN_MS) {
      lastScan = t;
      const found = new Set(document.querySelectorAll('[data-snow-ledge]'));
      for (const el of ledges.keys()) if (!found.has(el)) ledges.delete(el);
      for (const el of found) register(el);
    }
    for (const [el, l] of ledges) {
      const r = el.getBoundingClientRect();
      const onScreen = r.width > 24 && r.height > 12 && r.bottom > -40 && r.top < h + 40;
      // A button faded out, or slid under another section (the pinned hero's), carries no snow.
      const shown = onScreen && el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false;
      let visible = shown;
      if (shown && r.top > 0 && r.top < h) {
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 8));
        visible = !hit || el === hit || el.contains(hit) || hit.contains(el);
      }
      if (visible) fit(l, r);
      else l.rect = null;
    }
  };

  /** Add a soft bump of snow centred on column i. */
  const bump = (l, i, amount, sigma) => {
    const r = l.rect;
    const maxH = maxFor(r);
    const reach = Math.ceil(sigma * 2.5);
    for (let k = -reach; k <= reach; k += 1) {
      const j = i + k;
      if (j < 0 || j >= l.cols.length) continue;
      const cap = pillAt(r.left + (j + 0.5) * STEP, r).hold * maxH * drift(l, j);
      l.cols[j] = Math.min(cap, l.cols[j] + amount * Math.exp(-(k * k) / (2 * sigma * sigma)));
    }
  };

  /** Fine snow keeps settling on every button on screen. */
  const settle = (dt) => {
    for (const l of ledges.values()) {
      if (!l.rect || !l.cols) continue;
      let hits = l.rect.width * FINE_FALL * dt;
      while (hits > 0) {
        if (hits < 1 && Math.random() > hits) break;
        hits -= 1;
        bump(l, Math.floor(Math.random() * l.cols.length), rand(0.35, 0.8), rand(1.5, 3));
      }
    }
  };

  /** A crystal now at (x, y), a frame ago at prevY: does it land on a button? */
  const tryLand = (x, y, prevY, size) => {
    for (const l of ledges.values()) {
      const r = l.rect;
      if (!r || !l.cols || x < r.left || x > r.right) continue;
      const i = Math.min(l.cols.length - 1, Math.floor((x - r.left) / STEP));
      const { top, hold } = pillAt(r.left + (i + 0.5) * STEP, r);
      if (hold < 0.15) continue;
      const surface = top - l.cols[i];
      if (prevY >= surface || y < surface) continue;
      bump(l, i, 1 + Math.min(3, size * 0.16), Math.max(1.8, (size * 0.42) / STEP));
      return true;
    }
    return false;
  };

  /** Press: the pile breaks into clumps, the icicles snap, the frost thaws. */
  const shake = (el) => {
    const l = ledges.get(el);
    if (!l || !l.cols) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    for (let i = 0; i < l.cols.length; i += 3) {
      const hgt = l.cols[i];
      if (hgt < 0.8) continue;
      const x = r.left + (i + 0.5) * STEP;
      particles.push({
        kind: 'clump',
        x,
        y: pillAt(x, r).top - hgt / 2,
        vx: ((x - cx) / Math.max(1, r.width)) * 160 + rand(-40, 40),
        vy: rand(-190, -60),
        size: hgt * 0.42 + rand(0.8, 1.8),
        age: 0,
        life: rand(0.9, 1.4),
      });
    }
    l.cols.fill(0);
    if (l.icicles) {
      for (const ic of l.icicles) {
        const x = r.left + ic.at * r.width;
        particles.push({
          kind: 'ice',
          x,
          y: pillAt(x, r).bottom,
          vx: rand(-30, 30),
          vy: rand(-40, 10),
          len: ic.len,
          w: ic.w,
          rot: 0,
          spin: rand(-6, 6),
          age: 0,
          life: rand(1, 1.5),
        });
      }
      l.icicles = null;
    }
    l.frozen = false;
    el.removeAttribute('data-frozen');
  };

  const ledgeFrom = (target) => (target instanceof Element ? target.closest('[data-snow-ledge]') : null);
  const onPointerDown = (e) => {
    const el = ledgeFrom(e.target);
    if (el) shake(el);
  };
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = ledgeFrom(e.target);
    if (el) shake(el);
  };
  document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
  document.addEventListener('keydown', onKeyDown, { capture: true });

  /** Draw piles and icicles, under the falling snow. */
  const drawLedges = (ctx, dark, dt) => {
    settle(dt);
    const c = dark ? COLOURS.dark : COLOURS.light;
    for (const l of ledges.values()) {
      const r = l.rect;
      if (!r || !l.cols) continue;
      const n = l.cols.length;
      const pts = new Array(n);
      for (let i = 0; i < n; i += 1) {
        const x = Math.min(r.right, r.left + (i + 0.5) * STEP);
        pts[i] = { x, base: pillAt(x, r).top, h: l.cols[i] };
      }

      // The pile: a smooth top over the columns, closed a little below its base so it sits into the edge.
      const pile = new Path2D();
      pile.moveTo(pts[0].x, pts[0].base - pts[0].h);
      for (let i = 1; i < n; i += 1) {
        const a = pts[i - 1];
        const b = pts[i];
        pile.quadraticCurveTo(a.x, a.base - a.h, (a.x + b.x) / 2, (a.base - a.h + b.base - b.h) / 2);
      }
      pile.lineTo(pts[n - 1].x, pts[n - 1].base - pts[n - 1].h);
      for (let i = n - 1; i >= 0; i -= 1) pile.lineTo(pts[i].x, pts[i].base + Math.min(2.5, pts[i].h * 0.4));
      pile.closePath();

      // Soft contact shadow, then the snow, then a cool shade along its underside for depth.
      ctx.save();
      ctx.shadowColor = c.shadow;
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 1.5;
      ctx.fillStyle = c.snow;
      ctx.fill(pile);
      ctx.restore();
      ctx.save();
      ctx.clip(pile);
      ctx.beginPath();
      for (let i = 0; i < n; i += 1) {
        const p = pts[i];
        const y = p.base - p.h * 0.5;
        if (i === 0) ctx.moveTo(p.x, y);
        else ctx.lineTo(p.x, y);
      }
      for (let i = n - 1; i >= 0; i -= 1) ctx.lineTo(pts[i].x, pts[i].base + 3);
      ctx.closePath();
      ctx.fillStyle = c.shade;
      ctx.fill();
      ctx.restore();

      // The pile's upper edge, so white snow still reads on a white page.
      ctx.beginPath();
      let drawing = false;
      for (const p of pts) {
        if (p.h < 0.6) { drawing = false; continue; }
        if (drawing) ctx.lineTo(p.x, p.base - p.h);
        else { ctx.moveTo(p.x, p.base - p.h); drawing = true; }
      }
      ctx.strokeStyle = c.edge;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Icicles grow in once, each on its own delay.
      if (l.frozen && l.icicles) {
        for (const ic of l.icicles) {
          const g = Math.min(1, Math.max(0, (clock - l.born - ic.delay) / 1.4));
          if (g <= 0) continue;
          const x = r.left + ic.at * r.width;
          drawIcicle(ctx, x, pillAt(x, r).bottom - 1, ic.w, ic.len * (1 - (1 - g) ** 3), c);
        }
      }
    }
  };

  /** Advance and draw what a press knocked off. */
  const drawParticles = (ctx, dark, dt) => {
    if (!particles.length) return;
    const c = dark ? COLOURS.dark : COLOURS.light;
    particles = particles.filter((p) => {
      p.age += dt;
      p.vy += GRAVITY * dt;
      p.vx *= 1 - 1.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.age > p.life || p.y > viewH + 30) return false;
      ctx.globalAlpha = 1 - (p.age / p.life) ** 2;
      if (p.kind === 'clump') {
        // A soft clump: a slightly squashed blob with a cool shadow, no outline.
        ctx.save();
        ctx.shadowColor = c.shadow;
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 1;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 1.15, p.size * 0.9, p.vx * 0.004, 0, Math.PI * 2);
        ctx.fillStyle = c.snow;
        ctx.fill();
        ctx.restore();
      } else {
        p.rot += p.spin * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawIcicle(ctx, 0, 0, p.w, p.len, c);
        ctx.restore();
      }
      return true;
    });
    ctx.globalAlpha = 1;
  };

  const destroy = () => {
    document.removeEventListener('pointerdown', onPointerDown, { capture: true });
    document.removeEventListener('keydown', onKeyDown, { capture: true });
    for (const el of ledges.keys()) el.removeAttribute('data-frozen');
    ledges.clear();
    particles = [];
  };

  return { update, tryLand, drawLedges, drawParticles, destroy };
}
