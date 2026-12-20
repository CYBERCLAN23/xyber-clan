/*
 * The XyberClan kit: simple. A pale cyan ground, white cards, deep navy ink, and every
 * headline in one bright blue. The pieces every section is built from, and the one motion
 * hook that gives the site its calm, friendly movement.
 *
 *   Headline     heavy Plus Jakarta Sans in the headline blue; a closing stop becomes the spark
 *   Eyebrow      the short line that says what the page or section is
 *   RoundArrow   the big round arrow button
 *   Doodle       hand-drawn action strokes, drawn on as they arrive
 *   PageHero     the opening of every inner page
 *
 * Motion is declared in markup and run by useBrandMotion:
 *   data-rise          rises and fades in, in small batches as it arrives
 *   data-pop           pops in with a little overshoot
 *   data-reveal        a picture that grows from a smaller rounded card
 *   data-parallax="px" drifts that far while its section scrolls by
 *   data-float         bobs gently, forever
 *   data-draw          an SVG stroke that draws itself
 * Everything is skipped with reduced motion and in the inline editor.
 */
import { useRef } from 'react';
import { useCMS } from '../context/CMSContext';
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../lib/motion';
import { withSparkStop } from './Spark';

export const NAVY = '#1e3762';
export const NAVY_FIELD = 'bg-[#1e3762] text-white';
/** A friendly surface: rounded, one tone off the page, no shadow at rest. */
export const CARD = 'rounded-[var(--r-card)] bg-paper-2 text-ink';
export const CARD_MUTED = 'text-ink-2';
const OUT = 'expo.out';
const POP = 'back.out(1.6)';

/**
 * A heavy heading in the headline blue (light cyan on dark fields). Words rise out of masks
 * as it arrives; a closing full stop becomes the spark. `accent` is accepted for older calls
 * and ignored: the whole heading is the accent. In the inline editor it renders `editable`.
 */
export function Headline({ text, as: Tag = 'h2', id, onDark = false, className = '', editable }) {
  const { isEditing } = useCMS();
  if (isEditing && editable) return editable;
  const words = String(text || '').trim().split(/\s+/);
  return (
    <Tag id={id} data-headline="" className={`font-[family-name:var(--font-display)] font-extrabold leading-[0.98] tracking-[-0.045em] ${onDark ? 'text-cyan' : 'text-head'} ${className}`}>
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.14em] pr-[0.03em] -mb-[0.14em] align-top">
            <span className="xc-word inline-block whitespace-nowrap">{i === words.length - 1 ? withSparkStop(w) : w}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/** The short line above a heading that says what the page or section is. */
export function Eyebrow({ children, className = '', onDark = false }) {
  return <p data-rise className={`text-[clamp(1rem,1.2vw,1.2rem)] font-medium tracking-[-0.01em] ${onDark ? 'text-white/80' : 'text-ink'} ${className}`}>{children}</p>;
}

/** The big round arrow: a blue circle, the arrow slides through on hover. `dir` is right or down. */
export function RoundArrow({ dir = 'right', className = '', tone = 'blue' }) {
  const ground = { blue: 'bg-head text-white dark:text-[#0b1824]', white: 'bg-white text-[#12304f]', navy: 'bg-navy text-white' }[tone];
  const rot = dir === 'down' ? 'rotate-90' : dir === 'up' ? '-rotate-90' : '';
  return (
    <span aria-hidden="true" className={`relative grid aspect-square shrink-0 place-items-center overflow-hidden rounded-full transition-transform duration-500 ease-[var(--ease-spring)] group-hover:scale-105 ${ground} ${className}`}>
      <span className={`relative block h-[34%] w-[34%] overflow-hidden ${rot}`}>
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 16 16" className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-[var(--ease-out)] ${k ? '-translate-x-[130%] group-hover:translate-x-0' : 'group-hover:translate-x-[130%]'}`}>
            <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
      </span>
    </span>
  );
}

/** Hand-drawn action strokes, like the marks that show something just moved. */
export function Doodle({ kind = 'burst', className = '' }) {
  const paths = {
    burst: ['M22 60 C18 48 17 40 19 30', 'M8 78 C16 76 24 77 31 80', 'M40 52 C44 44 47 39 52 34'],
    spark: ['M30 6 C31 20 31 30 30 44', 'M8 26 C20 25 40 25 52 26', 'M14 10 C22 18 38 34 46 42', 'M46 10 C38 18 22 34 14 42'],
    loop: ['M6 40 C20 6 46 8 44 28 C42 46 18 40 30 22 C40 8 70 10 86 30'],
    underline: ['M4 14 C40 6 90 6 140 12 C160 14 176 10 190 6'],
    heart: ['M32 54 C12 40 4 26 12 16 C20 7 31 12 32 22 C34 12 45 6 53 15 C61 25 52 40 32 54'],
  }[kind];
  const box = { burst: '0 0 60 90', spark: '0 0 60 52', loop: '0 0 92 50', underline: '0 0 194 20', heart: '0 0 64 60' }[kind];
  return (
    <svg viewBox={box} aria-hidden="true" className={`pointer-events-none overflow-visible text-ink ${className}`}>
      {paths.map((d, i) => (
        <path key={i} data-draw d={d} fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/* Ornaments of the earlier directions: kept so older imports resolve; they render nothing. */
/** A small white pill. */
export function Chip({ children, className = '' }) {
  return (
    <span className={`inline-flex h-9 items-center whitespace-nowrap rounded-full bg-paper-2 px-4 text-[0.9rem] font-semibold tracking-[-0.01em] text-ink ${className}`}>
      {children}
    </span>
  );
}

/** A big rounded field inside the page margins: navy for the one deep moment, otherwise white. */
export function Panel({ as: Tag = 'section', tone = 'white', className = '', inner = '', innerRef, children, ...rest }) {
  const look = tone === 'navy' ? 'bg-navy text-white' : 'bg-paper-2 text-ink';
  return (
    <Tag className={`panel-wrap ${className}`} {...rest}>
      <div ref={innerRef} className={`panel relative isolate overflow-hidden ${look} ${inner}`}>{children}</div>
    </Tag>
  );
}

/** Runs every data-attribute motion inside `root`. Call once per section. */
export function useBrandMotion(root, deps = []) {
  const { isEditing } = useCMS();
  useGSAP(() => {
    if (isEditing || reducedMotion() || !root.current) return;
    const el = root.current;
    const q = (s) => [...el.querySelectorAll(s)];

    q('[data-headline]').forEach((h) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      tl.from(h.querySelectorAll('.xc-word'), { yPercent: 110, duration: 1.1, ease: OUT, stagger: 0.05 }, 0);
    });

    const rise = q('[data-rise]');
    if (rise.length) {
      gsap.set(rise, { y: 32, autoAlpha: 0 });
      ScrollTrigger.batch(rise, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease: OUT, stagger: 0.08, overwrite: true }),
      });
    }

    const pop = q('[data-pop]');
    if (pop.length) {
      gsap.set(pop, { scale: 0.6, autoAlpha: 0 });
      ScrollTrigger.batch(pop, {
        start: 'top 94%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { scale: 1, autoAlpha: 1, duration: 0.9, ease: POP, stagger: 0.08, overwrite: true }),
      });
    }

    q('[data-reveal]').forEach((frame) => {
      const img = frame.querySelector('img, video');
      gsap.fromTo(frame, { clipPath: 'inset(10% 12% 10% 12% round 48px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: OUT, clearProps: 'clipPath',
        scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
      });
      if (img) {
        gsap.fromTo(img, { scale: 1.15 }, {
          scale: 1.02, ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
    });

    q('[data-parallax]').forEach((p) => {
      const d = Number(p.dataset.parallax || 40) / 2;
      gsap.fromTo(p, { y: -d }, { y: d, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    q('[data-draw]').forEach((path) => {
      const len = path.getTotalLength();
      gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
        strokeDashoffset: 0, duration: 0.7, ease: 'power2.out', delay: 0.3,
        scrollTrigger: { trigger: path.ownerSVGElement, start: 'top 90%', once: true },
      });
    });

    q('[data-float]').forEach((f, i) => {
      gsap.to(f, { y: -10, rotate: i % 2 ? 2 : -2, duration: 2.4 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  }, { scope: root, dependencies: [isEditing, ...deps] });
}

/**
 * The opening of every inner page, like the home page's: a short line saying what it is,
 * a very large blue title, the lead under it, an optional slot, and a hand-drawn mark.
 */
export function PageHero({ title, lead, eyebrow, editable, children, stage, className = '' }) {
  const root = useRef(null);
  useBrandMotion(root, [title]);
  return (
    <header ref={root} className={`shell relative pb-[clamp(56px,7vw,110px)] pt-[calc(var(--nav-h)+clamp(48px,7vw,120px))] ${className}`}>
      <div className={`grid gap-12 lg:grid-cols-12 lg:gap-[var(--gap)] ${stage ? 'lg:items-center' : 'lg:items-end'}`}>
        <div className={stage ? 'lg:col-span-6' : 'lg:col-span-8'}>
          {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
          <Headline as="h1" text={title} editable={editable} className="t-display max-w-[13ch]" />
          {lead && <div data-rise className="t-lead mt-8 max-w-[44ch] text-ink">{lead}</div>}
          {stage && children && <div data-rise className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
        </div>
        {stage && <div className="relative lg:col-span-6">{stage}</div>}
        {!stage && children && <div data-rise className="flex flex-col items-start gap-6 lg:col-span-4 lg:pb-3">{children}</div>}
      </div>
      {!stage && <Doodle kind="spark" className="absolute right-[6%] top-[calc(var(--nav-h)+48px)] hidden w-[clamp(44px,4vw,64px)] lg:block" />}
    </header>
  );
}

export const wordCount = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

/* Kept so that older imports still resolve; they render nothing. */
export function Sticker() { return null; }
export function GiantWord() { return null; }
export function Tag() { return null; }
export function Square() { return null; }
export function QuoteGlyph() { return null; }
