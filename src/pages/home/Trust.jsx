import { useRef } from 'react';
import { T, useT } from '../../lib/content';
import Button from '../../components/ui/Button';
import Link from '../../components/ui/Link';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { Doodle, Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { partners, trustCopy } from './trustData';

const COPY = {
  en: {
    eyebrow: 'Our partners & sponsors',
    title: 'Thank you for believing in us.',
    lead: 'Each of these organisations opened a door for us. So we wrote them a card. Drag them around.',
    lang: 'en',
    dear: 'Thank you,',
    note: 'for opening a door for us.',
    sign: 'The XyberClan team',
    join: 'Become a partner',
    all: 'Meet our partners',
  },
  fr: {
    eyebrow: 'Nos partenaires & sponsors',
    title: 'Merci de croire en nous.',
    lead: 'Chacune de ces organisations nous a ouvert une porte. Alors nous leur avons écrit une carte. Déplacez-les.',
    lang: 'fr',
    dear: 'Merci,',
    note: 'de nous avoir ouvert une porte.',
    sign: 'L’équipe XyberClan',
    join: 'Devenir partenaire',
    all: 'Voir nos partenaires',
  },
};

/* Where each postcard lands on the table (large screens): four to a row, each a little off. */
const JIT = [[0, 30, -6], [1, 0, 4], [-1, 46, -3], [0, 12, 5], [1, 36, 3], [-1, 6, -5], [0, 40, 6], [1, 14, -4]];
const ROW_H = 290;
const spotFor = (i) => {
  const [dx, dy, rot] = JIT[i % JIT.length];
  return { left: `${(i % 4) * 25 + dx}%`, top: Math.floor(i / 4) * ROW_H + dy, rot };
};

/** The stamp: the partner's logo inside a scalloped white frame. */
export function Stamp({ logo, mark, tone = '#1e3762' }) {
  return (
    <span className="relative block h-[84px] w-[72px] shrink-0 bg-white p-[6px] [mask:radial-gradient(circle_at_center,#000_62%,transparent_64%)_-4px_-4px/8px_8px,linear-gradient(#000,#000)_4px_4px/calc(100%-8px)_calc(100%-8px)_no-repeat] [mask-composite:add]">
      {logo ? (
        <span className="grid h-full w-full place-items-center bg-paper">
          <img src={logo} alt="" loading="lazy" decoding="async" className="h-[70%] w-[70%] object-contain" />
        </span>
      ) : (
        <span className="grid h-full w-full place-items-center px-1 text-center text-[0.8rem] font-extrabold leading-none tracking-[-0.02em] text-white" style={{ background: tone }}>
          {mark}
        </span>
      )}
    </span>
  );
}

/** The postmark: a ring of text and three wavy cancel lines. */
export function Postmark({ id }) {
  return (
    <svg viewBox="0 0 150 90" aria-hidden="true" className="pointer-events-none absolute right-[52px] top-3 w-[120px] text-head/70">
      <defs><path id={id} d="M45 45 m-30 0 a30 30 0 1 1 60 0 a30 30 0 1 1 -60 0" /></defs>
      <circle cx="45" cy="45" r="36" fill="none" stroke="currentColor" strokeWidth="2" />
      <text fontSize="9.5" fontWeight="800" letterSpacing="1.5" fill="currentColor"><textPath href={`#${id}`}>XYBERCLAN · CAMEROON ·</textPath></text>
      <text x="45" y="49" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">2026</text>
      {[36, 46, 56].map((y) => <path key={y} d={`M84 ${y} q8 -6 16 0 t16 0 t16 0 t16 0`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />)}
    </svg>
  );
}

function Postcard({ p, i, copy, visit }) {
  const spot = spotFor(i);
  return (
    <li
      data-card
      className="w-[min(86vw,380px)] shrink-0 snap-center lg:absolute lg:left-[var(--l)] lg:top-[var(--t)] lg:w-[min(24%,340px)]"
      style={{ '--l': spot.left, '--t': `${spot.top}px`, '--r': `${spot.rot}deg` }}
    >
      <div data-lift className="relative flex min-h-[230px] cursor-grab flex-col justify-between gap-6 overflow-hidden rounded-[18px] bg-paper-2 p-6 shadow-[0_26px_50px_-28px_rgba(18,48,79,0.55)] active:cursor-grabbing lg:[rotate:var(--r)]">
        <Postmark id={`pm-${i}`} />
        <div className="flex items-start justify-between gap-4">
          <p className="pt-1 text-[clamp(1.35rem,1.6vw,1.7rem)] font-extrabold leading-[1] tracking-[-0.045em] text-ink">
            {copy.dear}
            <span className="mt-1 block text-head">{p.name}</span>
          </p>
          <Stamp logo={p.logo} mark={p.mark} tone={p.tone} />
        </div>
        <div className="flex items-end justify-between gap-4">
          <p className="max-w-[20ch] text-[0.98rem] leading-snug text-ink">
            {(p.role && p.role[copy.lang]) || copy.note}
            <span className="mt-2 block text-[0.85rem] font-bold text-ink-2">— {copy.sign}</span>
          </p>
          {p.url && <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            draggable={false}
            aria-label={`${visit} ${p.name}`}
            className="shrink-0 rounded-full bg-paper px-3.5 py-2 text-[0.82rem] font-bold text-ink transition-colors hover:bg-head hover:text-white"
          >
            {visit} ↗
          </a>}
        </div>
      </div>
    </li>
  );
}

/**
 * Partners: a thank-you. A postcard for each partner, their logo as the stamp, scattered on
 * the table. On large screens the cards can be picked up and moved around.
 */
export default function Trust() {
  const { lang, tr, isEditing } = useT();
  const copy = COPY[lang] || COPY.en;
  const visit = (trustCopy[lang] || trustCopy.en).visit;
  const root = useRef(null);
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing) return undefined;
    const cards = [...root.current.querySelectorAll('[data-card]')];
    if (!reducedMotion()) {
      gsap.from(cards, {
        y: 160, rotate: (k) => (k % 2 ? 18 : -18), autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)', stagger: 0.09,
        scrollTrigger: { trigger: root.current.querySelector('[data-table]'), start: 'top 80%', once: true },
      });
    }

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      let z = 10;
      const offs = cards.map((card) => {
        let sx = 0; let sy = 0; let ox = 0; let oy = 0; let moved = false; let id = null;
        const lift = card.querySelector('[data-lift]');
        const down = (e) => {
          if (e.target.closest('a')) return;
          id = e.pointerId;
          card.setPointerCapture(id);
          sx = e.clientX; sy = e.clientY;
          ox = gsap.getProperty(card, 'x'); oy = gsap.getProperty(card, 'y');
          moved = false;
          card.style.zIndex = String((z += 1));
          gsap.to(lift, { scale: 1.04, duration: 0.25, ease: 'power2.out' });
        };
        const move = (e) => {
          if (e.pointerId !== id) return;
          const dx = e.clientX - sx; const dy = e.clientY - sy;
          if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
          gsap.set(card, { x: ox + dx, y: oy + dy });
          gsap.to(card, { rotate: gsap.utils.clamp(-10, 10, dx * 0.04), duration: 0.3, overwrite: 'auto' });
        };
        const up = (e) => {
          if (e.pointerId !== id) return;
          id = null;
          gsap.to(lift, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
          gsap.to(card, { rotate: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
          if (moved) e.preventDefault();
        };
        card.addEventListener('pointerdown', down);
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerup', up);
        card.addEventListener('pointercancel', up);
        return () => {
          card.removeEventListener('pointerdown', down);
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerup', up);
          card.removeEventListener('pointercancel', up);
        };
      });
      return () => offs.forEach((off) => off());
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section ref={root} aria-labelledby="trust-title" className="overflow-hidden py-[clamp(80px,10vw,160px)]">
      <div className="shell">
        <div className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
          <span className="mb-6 block w-[clamp(52px,5vw,72px)]">
            <Doodle kind="heart" className="w-full text-head" />
          </span>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <Headline
            id="trust-title"
            text={tr('trust.thanksTitle', copy.title)}
            className="t-display mt-5 max-w-[14ch]"
            editable={<T id="trust-title" k="trust.thanksTitle" fb={copy.title} as="h2" className="t-display mt-5" />}
          />
          <T data-rise k="trust.thanksLead" fb={copy.lead} as="p" className="t-lead mt-7 max-w-[42ch] text-ink" />
        </div>

        <ul data-table style={{ '--table-h': `${Math.ceil(partners.length / 4) * ROW_H + 240}px` }} className="relative -mx-[var(--margin)] mt-[clamp(48px,6vw,90px)] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--margin)] pb-8 pt-4 [scrollbar-width:none] lg:mx-auto lg:block lg:h-[var(--table-h)] lg:max-w-[1400px] lg:overflow-visible lg:p-0 [&::-webkit-scrollbar]:hidden">
          {partners.map((p, i) => <Postcard key={p.name} p={p} i={i} copy={copy} visit={visit} />)}
        </ul>

        <div data-rise className="mt-[clamp(32px,4vw,56px)] flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Button to="/partners/apply">{copy.join}</Button>
          <Link to="/partners" className="text-[1rem] font-semibold text-ink underline decoration-head decoration-2 underline-offset-[6px] transition-colors hover:text-head">{copy.all}</Link>
        </div>
      </div>
    </section>
  );
}
