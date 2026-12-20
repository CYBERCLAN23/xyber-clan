import { useCallback, useEffect, useRef, useState } from 'react';
import { G } from '../../brand/geometry';
import { T, Img, useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { Doodle, Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { testimonials, testimonialsCopy } from './testimonialsData';

const SECONDS = 8;

/**
 * The client's photo set as the head of the clan figure (the mark's cyan body
 * with the head ellipse), so every voice reads as one of the clan.
 */
function ClanAvatar({ n, className = '' }) {
  const { tr } = useT();
  return (
    <span className={`relative block shrink-0 ${className}`} style={{ aspectRatio: '420 / 350' }}>
      <svg viewBox="1580 582 420 350" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={G.body} fill="var(--brand-cyan)" />
      </svg>
      <span
        className="absolute overflow-hidden rounded-[50%] bg-blue outline outline-[3px] outline-[var(--paper)]"
        style={{ left: '42.4%', top: 0, width: '57.4%', height: '63.1%', transform: 'rotate(-5.8deg)' }}
      >
        <Img
          k={`testimonials.list.${n}.avatar`}
          src={testimonials[n].avatar}
          alt={tr(`testimonials.list.${n}.author`)}
          className="h-full w-full scale-110 object-cover"
        />
      </span>
    </span>
  );
}

function Attribution({ n }) {
  return (
    <div className="flex items-center gap-5">
      <ClanAvatar n={n} className="w-[76px] md:w-[92px]" />
      <div className="min-w-0">
        <T k={`testimonials.list.${n}.author`} as="p" className="t-title" />
        <p className="t-small text-ink-2">
          <T k={`testimonials.list.${n}.role`} />
          <span aria-hidden="true">, </span>
          <T k={`testimonials.list.${n}.company`} className="text-accent" />
        </p>
      </div>
    </div>
  );
}

function Heading() {
  return (
    <div className="flex flex-col gap-4">
      <T k="testimonials.badge" as="p" className="t-small text-ink-3" />
      <T id="testimonials-title" k="testimonials.title" as="h2" className="t-title max-w-[14ch]" />
      <T k="testimonials.subtitle" as="p" className="t-small max-w-[30ch] text-ink-2" />
    </div>
  );
}

/** One voice: a white card, the words big and bold, then who said them. */
function Card({ n }) {
  const { tr } = useT();
  return (
    <div className="flex h-full flex-col justify-between gap-10 rounded-[var(--r-card)] bg-paper-2 p-7 text-ink md:p-12">
      <blockquote>
        <p className="text-[clamp(1.6rem,3vw,3rem)] font-bold leading-[1.12] tracking-[-0.035em]">
          <span aria-hidden="true" className="text-head">“</span>{tr(`testimonials.list.${n}.quote`)}<span aria-hidden="true" className="text-head">”</span>
        </p>
      </blockquote>
      <figcaption className="flex items-center gap-4">
        <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-full bg-paper">
          <Img k={`testimonials.list.${n}.avatar`} src={testimonials[n].avatar} alt={tr(`testimonials.list.${n}.author`)} className="h-full w-full object-cover" />
        </span>
        <span className="min-w-0">
          <T k={`testimonials.list.${n}.author`} as="span" className="block text-[1.05rem] font-bold" />
          <span className="mt-0.5 block text-[0.92rem] text-ink-2">
            <T k={`testimonials.list.${n}.role`} />
            <span aria-hidden="true">, </span>
            <T k={`testimonials.list.${n}.company`} />
          </span>
        </span>
      </figcaption>
    </div>
  );
}

/** Testimonials: one voice at a time on a white card. */
export default function Testimonials() {
  const { lang, isEditing, tr } = useT();
  const copy = testimonialsCopy[lang] || testimonialsCopy.en;
  const root = useRef(null);
  const tween = useRef(null);
  const holdRef = useRef(false);
  const prevRef = useRef(null);
  const swipe = useRef(null);
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const count = testimonials.length;

  useEffect(() => {
    const ok = !reducedMotion();
    setCanAnimate(ok);
  }, []);

  const go = useCallback((n) => setActive(((n % count) + count) % count), [count]);

  // Every few seconds the next card comes in (not with reduced motion; paused while
  // the visitor points at or focuses the section).
  useEffect(() => {
    if (isEditing || !canAnimate) return undefined;
    tween.current = gsap.delayedCall(SECONDS, () => go(active + 1));
    if (holdRef.current) tween.current.pause();
    return () => { tween.current?.kill(); tween.current = null; };
  }, [active, canAnimate, isEditing, go]);

  useEffect(() => {
    holdRef.current = hold;
    if (!tween.current) return;
    if (hold) tween.current.pause();
    else tween.current.resume();
  }, [hold]);

  // Change of voice: the old quote fades up and away, the new one rises in.
  useGSAP(() => {
    if (isEditing || !canAnimate) return;
    const card = (n) => root.current.querySelector(`[data-slide="${n}"]`);
    const prev = prevRef.current;
    prevRef.current = active;
    if (prev === null) return;
    gsap.to(card(prev), { x: -60, rotate: -4, autoAlpha: 0, duration: 0.4, ease: 'power2.in' });
    gsap.fromTo(card(active), { x: 80, rotate: 4, autoAlpha: 0 }, { x: 0, rotate: 0, autoAlpha: 1, duration: 0.9, delay: 0.3, ease: 'back.out(1.4)' });
  }, { scope: root, dependencies: [active, isEditing, canAnimate] });

  useBrandMotion(root, [lang]);

  if (isEditing) {
    return (
      <section aria-labelledby="testimonials-title" className="section">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-[var(--gap)]">
          <div className="lg:col-span-3"><Heading /></div>
          <ol className="flex flex-col gap-16 lg:col-span-9">
            {testimonials.map((_, n) => (
              <li key={n} className="flex flex-col gap-8">
                <T k={`testimonials.list.${n}.quote`} as="p" className="t-headline" multiline />
                <Attribution n={n} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  };

  // A swipe on touch screens; a plain click or tap shows the next card.
  const onPointerDown = (e) => { swipe.current = e.clientX; };
  const onPointerUp = (e) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    go(active + (dx > 40 ? -1 : 1));
  };

  return (
    <section
      aria-labelledby="testimonials-title"
      aria-roledescription={copy.carousel}
      className="py-[clamp(20px,3vw,40px)]"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}
    >
      <div ref={root} className="relative py-[clamp(48px,6vw,100px)]">
        <div className="shell grid gap-y-10 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
          <div className="flex flex-col items-start gap-6 lg:col-span-4">
            <Eyebrow>{lang === 'fr' ? 'Témoignages' : 'Testimonials'}</Eyebrow>
            <Headline
              id="testimonials-title"
              text={tr('testimonials.title')}
              className="t-headline max-w-[9ch]"
              editable={<T id="testimonials-title" k="testimonials.title" as="h2" className="t-headline" />}
            />
            <T data-rise k="testimonials.subtitle" as="p" className="t-body max-w-[30ch] text-ink" />
            <div data-rise className="flex items-center gap-2" aria-hidden="true">
              {testimonials.map((_, n) => (
                <span key={n} className={`h-2.5 rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-out)] ${n === active ? 'w-8 bg-head' : 'w-2.5 bg-ink/20'}`} />
              ))}
            </div>
            <Doodle kind="loop" className="mt-4 hidden w-[clamp(80px,7vw,110px)] lg:block" />
          </div>

          {/* The card is the control: click, tap, swipe or arrow keys show the next voice. */}
          <div
            data-rise
            role="button"
            tabIndex={0}
            aria-label={`${copy.next} (${active + 1} ${copy.of} ${count})`}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="cursor-pointer touch-pan-y select-none rounded-[var(--r-card)] outline-none focus-visible:ring-4 focus-visible:ring-head/50 lg:col-span-8"
          >
            <div className="grid" aria-live={hold ? 'polite' : 'off'}>
              {testimonials.map((_, n) => {
                const on = n === active;
                return (
                  <figure
                    key={n}
                    data-slide={n}
                    role="group"
                    aria-roledescription={copy.slide}
                    aria-label={`${n + 1} ${copy.of} ${count}`}
                    aria-hidden={on ? undefined : true}
                    inert={on ? undefined : ''}
                    className={`col-start-1 row-start-1 ${on ? '' : 'pointer-events-none invisible opacity-0'}`}
                  >
                    <Card n={n} />
                  </figure>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
