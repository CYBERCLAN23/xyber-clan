// One signature picture for the opening of each inner page, each made from what that page is about.
import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, useGSAP, reducedMotion, finePointer } from '../lib/motion';
import Logo from './Logo';
import { isHolidaySeason } from '../utils/festive';
import { teamMembers, roleOf } from '../pages/home/teamTeaserData';
import { partners } from '../pages/home/trustData';
import { Stamp, Postmark } from '../pages/home/Trust';
import { projects } from '../pages/portfolio/data';
import ProjectMedia from '../pages/portfolio/ProjectMedia';
import { EVENT_DATES } from '../pages/events/data';

const ink = { '--mark-ink': 'var(--ink)', '--mark-ring': 'var(--paper-2)' };
const nameCase = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());

/* ------------------------------------------------------------------ Team */

/** The clan sat in a circle around our mark. Hover a face to read who it is. */
export function ClanCircle({ lang }) {
  const root = useRef(null);
  const [hi, setHi] = useState(null);
  const n = teamMembers.length;
  const spots = useMemo(() => teamMembers.map((_, i) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return { left: 50 + 40 * Math.cos(a), top: 50 + 40 * Math.sin(a) };
  }), [n]);

  useGSAP(() => {
    if (reducedMotion()) return;
    const box = root.current;
    const faces = box.querySelectorAll('[data-face]');
    const w = box.clientWidth;
    gsap.from(faces, {
      x: (i) => ((50 - spots[i].left) / 100) * w,
      y: (i) => ((50 - spots[i].top) / 100) * w,
      scale: 0, duration: 1.1, ease: 'back.out(1.5)', stagger: 0.06, delay: 0.35,
    });
    gsap.from(box.querySelector('[data-core]'), { scale: 0, rotate: -40, duration: 1, ease: 'back.out(1.8)', delay: 0.15 });
    const st = { trigger: box, start: 'top 30%', end: 'bottom top', scrub: 0.8 };
    gsap.to(box.querySelector('[data-ring]'), { rotate: 40, ease: 'none', scrollTrigger: st });
    gsap.to(box.querySelectorAll('[data-upright]'), { rotate: -40, ease: 'none', scrollTrigger: { ...st } });
  }, { scope: root });

  const who = hi == null ? null : teamMembers[hi];
  return (
    <div ref={root} role="img" aria-label={lang === 'fr' ? 'L’équipe XyberClan en cercle' : 'The XyberClan team in a circle'} className="relative mx-auto aspect-square w-full max-w-[560px]">
      <div data-ring className="absolute inset-0">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full text-head/50">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="0.6 2.2" strokeLinecap="round" />
        </svg>
        {teamMembers.map((m, i) => (
          <span
            key={m.key}
            data-face
            onPointerEnter={() => setHi(i)}
            onPointerLeave={() => setHi(null)}
            className="absolute block w-[19%] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${spots[i].left}%`, top: `${spots[i].top}%` }}
          >
            <span data-upright className={`block aspect-square overflow-hidden rounded-full bg-paper-2 ring-[5px] transition-[scale,box-shadow] duration-500 ease-[var(--ease-spring)] ${hi === i ? 'scale-[1.14] ring-head' : 'ring-paper-2'}`}>
              <img src={m.image} alt="" loading="eager" decoding="async" className="h-full w-full object-cover object-top" />
            </span>
          </span>
        ))}
      </div>
      <div data-core className="absolute left-1/2 top-1/2 grid aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper-2 p-[9%] text-center shadow-[0_30px_60px_-34px_rgba(18,48,79,0.5)]">
        {who ? (
          <span className="flex flex-col items-center gap-1.5">
            <span className="text-[clamp(0.95rem,1.4vw,1.25rem)] font-extrabold leading-tight tracking-[-0.03em] text-ink">{nameCase(who.name)}</span>
            <span className="line-clamp-2 text-[0.8rem] leading-snug text-ink-2">{roleOf(who.key, lang)}</span>
          </span>
        ) : (
          <span className="flex flex-col items-center gap-3">
            <Logo variant="symbol" festive={isHolidaySeason()} decorative className="h-auto w-[52%] overflow-visible" style={ink} />
            <span className="text-[0.85rem] font-bold leading-tight text-ink-2">{lang === 'fr' ? `${n} bâtisseurs, un clan` : `${n} builders, one clan`}</span>
          </span>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Speakers */

/** A dark stage with one spotlight. It follows the pointer; on touch, tap a face. */
export function SpeakerSpotlight({ people, lang }) {
  const root = useRef(null);
  const beam = useRef(null);
  const list = people.filter((p) => p.image && !/\.svg$/i.test(p.image)).slice(0, 5);
  const spots = list.map((_, i) => ({ x: 13 + (i * 74) / Math.max(1, list.length - 1), y: i % 2 ? 50 : 42 }));
  const [on, setOn] = useState(0);
  const pos = useRef({ x: spots[0]?.x ?? 50, y: spots[0]?.y ?? 45 });
  const onRef = useRef(0);

  const paint = () => {
    const el = root.current;
    if (!el) return;
    const { x, y } = pos.current;
    el.style.setProperty('--x', `${x}%`);
    el.style.setProperty('--y', `${y}%`);
    beam.current?.setAttribute('points', `47,0 53,0 ${x + 12},${y + 10} ${x - 12},${y + 10}`);
    let best = 0; let d = Infinity;
    spots.forEach((s, i) => { const k = (s.x - x) ** 2 + (s.y - y) ** 2; if (k < d) { d = k; best = i; } });
    if (best !== onRef.current) { onRef.current = best; setOn(best); }
  };
  const go = (x, y, duration = 0.6) => gsap.to(pos.current, { x, y, duration, ease: 'power3.out', overwrite: true, onUpdate: paint });

  useEffect(() => { paint(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useGSAP(() => {
    if (reducedMotion() || !spots.length) return;
    gsap.from(root.current.querySelectorAll('[data-guest]'), { y: 40, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.5)', stagger: 0.08, delay: 0.3 });
    pos.current.x = -20;
    paint();
    go(spots[0].x, spots[0].y, 1.4);
  }, { scope: root });

  const move = (e) => {
    if (!finePointer()) return;
    const r = root.current.getBoundingClientRect();
    go(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100, 0.5);
  };
  const leave = () => { const s = spots[onRef.current]; if (s) go(s.x, s.y); };
  const who = list[on];

  return (
    <div
      ref={root}
      onPointerMove={move}
      onPointerLeave={leave}
      className="relative aspect-[5/4] w-full overflow-hidden rounded-[var(--r-panel)] bg-[#0b1a33]"
    >
      {list.map((p, i) => (
        <button
          key={p.name}
          type="button"
          data-guest
          onClick={() => go(spots[i].x, spots[i].y)}
          aria-label={p.name}
          className="absolute block w-[20%] -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%` }}
        >
          <span className="block aspect-[3/4] overflow-hidden rounded-[40%_40%_14px_14px] bg-white/10">
            <img src={p.image} alt="" loading="eager" decoding="async" className="h-full w-full object-cover object-top" />
          </span>
        </button>
      ))}
      {/* The dark, with a hole where the light falls */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background:radial-gradient(circle_at_var(--x,50%)_var(--y,45%),transparent_0,transparent_12%,rgba(8,18,38,0.9)_23%)]" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
        <polygon ref={beam} points="47,0 53,0 62,55 38,55" fill="#fff" opacity="0.07" />
      </svg>
      <span aria-hidden="true" className="absolute left-1/2 top-0 h-5 w-16 -translate-x-1/2 rounded-b-[12px] bg-[#1e3762]">
        <span className="absolute inset-x-3 bottom-0 h-1.5 rounded-full bg-[#fff6c8]" />
      </span>
      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-0 p-[clamp(18px,2.4vw,30px)]">
        <p className="text-[0.82rem] font-semibold text-cyan">{lang === 'fr' ? 'Sur scène' : 'On stage'}</p>
        <p className="mt-1 text-[clamp(1.3rem,2vw,1.8rem)] font-extrabold leading-tight tracking-[-0.04em] text-white">{who?.name}</p>
        <p className="mt-1 line-clamp-1 text-[0.9rem] text-white/70">{who?.role}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Partners */

const CARD_SPOTS = [
  { left: '0%', top: '10%', rot: -9 },
  { left: '30%', top: '0%', rot: 7 },
  { left: '14%', top: '40%', rot: -2 },
];

/** Three thank-you postcards fanned on the table. */
export function PostcardFan({ lang }) {
  const root = useRef(null);
  const dear = lang === 'fr' ? 'Merci,' : 'Thank you,';
  const sign = lang === 'fr' ? '— L’équipe XyberClan' : '— The XyberClan team';
  useGSAP(() => {
    if (reducedMotion()) return;
    gsap.from(root.current.querySelectorAll('[data-card]'), {
      y: 220, x: 80, rotate: 25, autoAlpha: 0, duration: 1, ease: 'back.out(1.2)', stagger: 0.14, delay: 0.3,
    });
  }, { scope: root });
  return (
    <div ref={root} className="relative mx-auto aspect-[6/5] w-full max-w-[620px]">
      {partners.slice(0, 3).map((p, i) => (
        <a
          key={p.name}
          data-card
          href={p.url || '#cloud'}
          target="_blank"
          rel="noopener noreferrer"
          className="group absolute block w-[68%] hover:z-10"
          style={{ left: CARD_SPOTS[i].left, top: CARD_SPOTS[i].top }}
        >
          <span
            className="relative flex aspect-[3/2] flex-col justify-between overflow-hidden rounded-[18px] bg-paper-2 p-[6%] shadow-[0_26px_50px_-28px_rgba(18,48,79,0.55)] transition-[rotate,translate] duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-3 group-hover:![rotate:0deg]"
            style={{ rotate: `${CARD_SPOTS[i].rot}deg` }}
          >
            <Postmark id={`hero-pm-${i}`} />
            <span className="flex items-start justify-between gap-3">
              <span className="text-[clamp(1.2rem,1.8vw,1.75rem)] font-extrabold leading-[1] tracking-[-0.045em] text-ink">
                {dear}
                <span className="mt-1 block text-head">{p.name}</span>
              </span>
              <Stamp logo={p.logo} mark={p.mark} tone={p.tone} />
            </span>
            <span className="text-[0.85rem] font-bold text-ink-2">{sign}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- Portfolio */

const host = (p) => {
  try { if (p.url && p.url !== '#') return new URL(p.url).host.replace(/^www\./, ''); } catch { /* fall through */ }
  return `xyberclan.dev/work/${p.client.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
};

/** A browser window with one tab per project: open a tab, the address types itself, the site appears. */
export function BrowserTabs({ lang }) {
  const root = useRef(null);
  const [active, setActive] = useState(1);
  const [typed, setTyped] = useState('');
  const p = projects[active] || projects[0];

  useEffect(() => {
    const full = host(p);
    if (reducedMotion()) { setTyped(full); return undefined; }
    let k = 0;
    setTyped('');
    const t = window.setInterval(() => { k += 1; setTyped(full.slice(0, k)); if (k >= full.length) window.clearInterval(t); }, 28);
    return () => window.clearInterval(t);
  }, [p]);

  useEffect(() => {
    if (reducedMotion() || !root.current) return;
    const screen = root.current.querySelector('[data-screen]');
    gsap.fromTo(screen, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power3.inOut', delay: 0.15 });
  }, [active]);

  useGSAP(() => {
    if (reducedMotion()) return;
    gsap.from(root.current, { y: 60, rotate: 3, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)', delay: 0.25 });
  }, { scope: root });

  return (
    <div ref={root} className="mx-auto w-full max-w-[640px]">
      <div className="overflow-hidden rounded-[22px] bg-paper-2 shadow-[0_40px_80px_-40px_rgba(18,48,79,0.55)]">
        <div className="flex items-center gap-3 px-4 pt-3">
          <span aria-hidden="true" className="flex gap-1.5">
            {['#ff6b5e', '#ffbd2e', '#28c840'].map((c) => <span key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />)}
          </span>
          <div role="tablist" aria-label={lang === 'fr' ? 'Projets' : 'Projects'} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {projects.map((pr, i) => (
              <button
                key={pr.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={`shrink-0 rounded-t-[12px] px-3.5 py-2 text-[0.82rem] font-bold transition-colors ${i === active ? 'bg-paper text-ink' : 'text-ink-2 hover:text-head'}`}
              >
                {pr.logoText}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-paper px-4 py-3">
          <p className="flex items-center gap-2 rounded-full bg-paper-2 px-4 py-2 text-[0.88rem] text-ink-2">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-head" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            <span className="truncate font-semibold text-ink">{typed}</span>
            <span aria-hidden="true" className="-ml-1.5 h-4 w-[2px] bg-head" />
          </p>
        </div>
        <div data-screen className="relative aspect-[16/10] bg-paper">
          <ProjectMedia key={p.id} project={p} size="card" eager />
        </div>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline justify-between gap-2 px-2 text-[0.95rem]">
        <span className="font-extrabold tracking-[-0.02em] text-ink">{p.client}</span>
        <span className="text-ink-2">{p.category} · {p.geography}</span>
      </p>
    </div>
  );
}

/* --------------------------------------------------------------- Journey */

function Barcode({ className = '' }) {
  const bars = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2];
  return (
    <span aria-hidden="true" className={`flex items-stretch gap-[3px] ${className}`}>
      {bars.map((b, i) => <span key={i} className="block bg-current" style={{ width: b * 2 }} />)}
    </span>
  );
}

/** A boarding pass for the trip: from the first idea to today, with every milestone a stop. */
export function BoardingPass({ count, lang, inception }) {
  const root = useRef(null);
  const year = new Date().getFullYear();
  const L = lang === 'fr'
    ? { pass: 'Carte d’embarquement', from: 'Départ', to: 'Arrivée', idea: 'Une idée d’étudiants', today: 'Aujourd’hui', who: 'Passager', you: 'Vous', stops: 'Escales', gate: 'Porte', seat: 'Siège', board: 'Défilez pour embarquer', flight: 'Vol', stamp: 'EMBARQUÉ' }
    : { pass: 'Boarding pass', from: 'From', to: 'To', idea: 'A student idea', today: 'Today', who: 'Passenger', you: 'You', stops: 'Stops', gate: 'Gate', seat: 'Seat', board: 'Scroll to board', flight: 'Flight', stamp: 'BOARDED' };

  useGSAP(() => {
    if (reducedMotion()) return;
    gsap.timeline({ delay: 0.3 })
      .from(root.current, { y: 80, rotate: -5, autoAlpha: 0, duration: 1, ease: 'back.out(1.3)' })
      .from(root.current.querySelector('[data-line]'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.9, ease: 'power2.inOut' }, '-=0.3')
      .fromTo(root.current.querySelector('[data-plane]'), { left: '0%' }, { left: '100%', duration: 0.9, ease: 'power2.inOut' }, '<')
      .from(root.current.querySelector('[data-stamp]'), { scale: 2.4, rotate: -40, autoAlpha: 0, duration: 0.5, ease: 'back.out(2.2)' });
  }, { scope: root });

  const field = (k, v) => (
    <div>
      <dt className="text-[0.75rem] font-semibold text-ink-3">{k}</dt>
      <dd className="mt-0.5 text-[1.05rem] font-extrabold tracking-[-0.02em] text-ink">{v}</dd>
    </div>
  );

  return (
    <div ref={root} className="mx-auto flex w-full max-w-[640px] flex-col overflow-hidden rounded-[24px] shadow-[0_40px_80px_-40px_rgba(18,48,79,0.55)] sm:flex-row">
      <div className="relative flex-1 bg-paper-2 p-[clamp(20px,3vw,32px)]">
        <div className="flex items-center justify-between gap-4">
          <Logo variant="lockup" festive={isHolidaySeason()} decorative className="h-8 w-auto overflow-visible" style={ink} />
          <span className="text-[0.82rem] font-bold text-ink-2">{L.pass}</span>
        </div>
        <div className="mt-7 flex items-end gap-4">
          <div>
            <p className="text-[0.75rem] font-semibold text-ink-3">{L.from}</p>
            <p className="tabular text-[clamp(2.4rem,4.4vw,3.6rem)] font-extrabold leading-none tracking-[-0.05em] text-head">{inception}</p>
            <p className="mt-1 text-[0.85rem] text-ink-2">{L.idea}</p>
          </div>
          <div aria-hidden="true" className="relative mb-9 flex-1">
            <span data-line className="block h-[3px] rounded-full [background:repeating-linear-gradient(90deg,var(--ink-3)_0_6px,transparent_6px_12px)]" />
            <span data-plane className="absolute top-1/2 block h-3 w-7 -translate-x-1/2 -translate-y-1/2 rotate-[-20deg] rounded-full bg-cyan" style={{ left: '100%' }} />
          </div>
          <div className="text-right">
            <p className="text-[0.75rem] font-semibold text-ink-3">{L.to}</p>
            <p className="tabular text-[clamp(2.4rem,4.4vw,3.6rem)] font-extrabold leading-none tracking-[-0.05em] text-head">{year}</p>
            <p className="mt-1 text-[0.85rem] text-ink-2">{L.today}</p>
          </div>
        </div>
        <dl className="mt-7 grid grid-cols-4 gap-3">
          {field(L.who, L.you)}
          {field(L.stops, count)}
          {field(L.gate, 'CM')}
          {field(L.seat, '1A')}
        </dl>
        <span data-stamp aria-hidden="true" className="absolute left-1/2 top-5 -translate-x-1/2 rotate-[-10deg] rounded-[10px] border-[3px] border-head px-2.5 py-1 text-[0.8rem] font-extrabold tracking-[0.04em] text-head opacity-80">
          {L.stamp}
        </span>
      </div>
      <div className="relative flex items-center justify-between gap-4 bg-head p-[clamp(20px,3vw,28px)] text-white sm:w-[30%] sm:flex-col sm:items-start dark:text-[#0b1824]">
        {/* Perforation: a row of punched holes along the tear */}
        <span aria-hidden="true" className="absolute -top-[7px] left-0 right-0 flex justify-around sm:-left-[7px] sm:bottom-0 sm:right-auto sm:top-0 sm:flex-col">
          {Array.from({ length: 9 }).map((_, i) => <span key={i} className="block h-3.5 w-3.5 rounded-full bg-paper" />)}
        </span>
        <div>
          <p className="text-[0.75rem] font-semibold opacity-80">{L.flight}</p>
          <p className="text-[1.3rem] font-extrabold tracking-[-0.03em]">XC-{inception}</p>
        </div>
        <Barcode className="h-12 sm:h-16" />
        <p className="text-[0.85rem] font-bold">{L.board} ↓</p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Events */

/** A tear-off calendar: the pages of our past events come off one by one and it stops on the latest. */
export function TearCalendar({ items, lang }) {
  const root = useRef(null);
  const loc = lang === 'fr' ? 'fr-FR' : 'en-GB';
  const pages = useMemo(() => items
    .filter((it) => it.start instanceof Date && !Number.isNaN(it.start.getTime()))
    .sort((a, b) => a.start - b.start)
    .slice(-6), [items]);

  useGSAP(() => {
    const sheets = [...root.current.querySelectorAll('[data-sheet]')];
    const torn = sheets.slice(0, -1);
    if (reducedMotion()) { gsap.set(torn, { autoAlpha: 0 }); return; }
    gsap.timeline({ delay: 0.5 })
      .from(root.current, { y: 60, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.4)' })
      .to(torn, {
        rotate: (i) => (i % 2 ? 18 : -22), y: 320, x: (i) => (i % 2 ? 90 : -70), autoAlpha: 0,
        transformOrigin: (i) => (i % 2 ? '100% 0%' : '0% 0%'), duration: 0.6, ease: 'power2.in', stagger: 0.32,
      })
      .from(root.current.querySelector('[data-latest]'), { y: 16, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' }, '-=0.2');
  }, { scope: root, dependencies: [pages.length] });

  if (!pages.length) return null;
  const big = (it) => (/^\d{4}-\d{2}$/.test(EVENT_DATES[it.id] || '')
    ? it.start.toLocaleDateString(loc, { month: 'short' }).replace('.', '')
    : String(it.start.getDate()));

  return (
    <div ref={root} className="relative mx-auto w-full max-w-[400px]">
      <div className="relative aspect-[4/5]">
        {/* the thickness of the pad */}
        <span aria-hidden="true" className="absolute inset-x-4 -bottom-4 top-4 rounded-[24px] bg-paper-3" />
        <span aria-hidden="true" className="absolute inset-x-2 -bottom-2 top-2 rounded-[24px] bg-paper-2/70" />
        {pages.map((it, i) => (
          <div
            key={it.idx}
            data-sheet
            className="absolute inset-0 flex flex-col overflow-hidden rounded-[24px] bg-paper-2 shadow-[0_30px_60px_-36px_rgba(18,48,79,0.55)]"
            style={{ zIndex: pages.length - i }}
          >
            <div className="flex items-center justify-between bg-head px-6 pb-4 pt-6 text-white dark:text-[#0b1824]">
              <span className="text-[1rem] font-extrabold tracking-[-0.02em]">{it.start.getFullYear()}</span>
              <span className="text-[0.9rem] font-bold capitalize">{it.start.toLocaleDateString(loc, { month: 'long' })}</span>
            </div>
            <div className="grid flex-1 place-items-center px-6">
              <span className="tabular text-[clamp(6rem,12vw,10rem)] font-extrabold capitalize leading-none tracking-[-0.06em] text-ink">{big(it)}</span>
            </div>
            <p className="line-clamp-2 px-6 pb-7 text-center text-[1rem] font-bold leading-snug text-ink-2">{it.title}</p>
          </div>
        ))}
        {/* binder rings */}
        <span aria-hidden="true" className="absolute -top-3 left-[24%] z-[50] h-8 w-3.5 rounded-full bg-ink" />
        <span aria-hidden="true" className="absolute -top-3 right-[24%] z-[50] h-8 w-3.5 rounded-full bg-ink" />
      </div>
      <p data-latest className="mt-8 text-center text-[0.95rem] font-semibold text-ink-2">
        {lang === 'fr' ? 'Notre dernier rendez-vous' : 'Our latest event'}
      </p>
    </div>
  );
}
