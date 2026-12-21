import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../../components/ui/Button';
import { useLenis } from '../../lib/SmoothScroll';
import { gsap, EASE, reducedMotion } from '../../lib/motion';
import { useT } from '../../lib/content';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
      <path d={dir === 'left' ? 'M10 3.5 5.5 8l4.5 4.5' : 'M6 3.5 10.5 8 6 12.5'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const initials = (name) => name
  .replace(/^(mr|mrs|ms|dr|m|mme)\.?\s+/i, '')
  .replace(/\(.*?\)/g, '')
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((w) => w[0].toUpperCase())
  .join('');

/**
 * The photos on a dark stage, the whole picture always visible (event posts carry their
 * branding at the edges), with a filmstrip of every photo underneath.
 */
function Stage({ images, title, objectPosition, c, index, setIndex }) {
  const start = useRef(null);
  const strip = useRef(null);
  const n = images.length;
  const go = (d) => setIndex((i) => (i + d + n) % n);

  useEffect(() => {
    const el = strip.current?.children[index];
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  return (
    <div className="relative flex h-full flex-col bg-[#0d1b30]">
      <div
        className="relative min-h-0 flex-1 overflow-hidden"
        role="group"
        aria-roledescription="carousel"
        aria-label={title}
        onPointerDown={(e) => { start.current = e.clientX; }}
        onPointerUp={(e) => {
          if (start.current == null || n < 2) return;
          const dx = e.clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        {images.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`${title} - ${i + 1}`}
            aria-hidden={i !== index}
            decoding="async"
            draggable="false"
            style={{ objectPosition }}
            className={`absolute inset-0 h-full w-full select-none object-contain p-4 transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out)] md:p-8 ${i === index ? 'scale-100 opacity-100 blur-0' : 'pointer-events-none scale-[1.03] opacity-0 blur-[6px]'}`}
          />
        ))}
        {n > 1 && (
          <>
            <span className="absolute left-4 top-4 rounded-full bg-white/12 px-3.5 py-1.5 text-[0.85rem] font-bold tabular text-white md:left-6 md:top-6" aria-live="polite">
              {c.photo} {index + 1} / {n}
            </span>
            <button type="button" onClick={() => go(-1)} aria-label={c.prev} className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/12 text-white backdrop-blur-sm transition-[background-color,color,transform] duration-300 hover:bg-cyan hover:text-[#0b1824] active:scale-95 md:left-5">
              <Chevron dir="left" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={c.next} className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/12 text-white backdrop-blur-sm transition-[background-color,color,transform] duration-300 hover:bg-cyan hover:text-[#0b1824] active:scale-95 md:right-5">
              <Chevron dir="right" />
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <ol ref={strip} className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none] md:px-6 md:pb-6">
          {images.map((src, i) => (
            <li key={`t-${src}-${i}`} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${c.photo} ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                className={`block h-14 w-20 overflow-hidden rounded-[10px] transition-[opacity,transform,box-shadow] duration-300 md:h-16 md:w-24 ${i === index ? 'opacity-100 shadow-[0_0_0_2px_var(--brand-cyan)]' : 'opacity-45 hover:opacity-80'}`}
              >
                <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** The event as a pass: a date band like a calendar page, a tear line, the story, the people. */
function Pass({ ev, c, titleId }) {
  const { lang } = useT();
  const loc = lang === 'fr' ? 'fr-FR' : 'en-GB';
  const month = ev.start ? ev.start.toLocaleDateString(loc, { month: 'short' }).replace('.', '') : null;
  const year = ev.start ? ev.start.getFullYear() : null;
  return (
    <article data-pass className="relative overflow-hidden rounded-[24px] bg-paper-2 shadow-[0_30px_60px_-40px_rgba(18,48,79,0.6)]">
      <header className="flex items-end justify-between gap-4 bg-head px-6 pb-6 pt-7 text-white md:px-8 dark:text-[#0b1824]">
        <div>
          <p className="text-[0.85rem] font-bold opacity-80">{c.panelLabel}</p>
          {month ? (
            <p className="mt-1 flex items-baseline gap-3">
              <span className="text-[clamp(2.8rem,5vw,4rem)] font-extrabold capitalize leading-none tracking-[-0.05em]">{month}</span>
              <span className="text-[1.2rem] font-extrabold tabular opacity-80">{year}</span>
            </p>
          ) : (
            <p className="mt-2 text-[1.6rem] font-extrabold leading-none tracking-[-0.03em]">{ev.date}</p>
          )}
        </div>
        <span className="mb-1 rounded-full bg-white/15 px-3.5 py-1.5 text-[0.85rem] font-bold">{ev.type}</span>
      </header>

      {/* the tear line */}
      <div aria-hidden="true" className="relative h-0">
        <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-paper" />
        <span className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-paper" />
        <span className="absolute left-6 right-6 top-0 border-t-2 border-dashed border-white/50" />
      </div>

      <div className="relative px-6 pb-8 pt-7 md:px-8">
        <span data-stamp className="absolute right-5 top-5 rotate-[-9deg] rounded-[10px] border-[3px] border-head px-3 py-1 text-[0.8rem] font-extrabold uppercase tracking-[0.08em] text-head md:right-7">
          {ev.upcoming ? c.statusUpcoming : c.statusCompleted}
        </span>
        <h2 id={titleId} className="max-w-[20ch] pr-28 text-[clamp(1.5rem,2.2vw,2.1rem)] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink">
          {ev.title}
        </h2>
        <p className="mt-2 text-[0.95rem] font-semibold text-head">{ev.date}</p>
        <p className="t-body mt-5 max-w-[60ch] whitespace-pre-line text-ink-2">{ev.description}</p>

        {ev.speakers?.length > 0 && (
          <div className="mt-8">
            <p className="text-[0.9rem] font-bold text-ink">{c.speakers}</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {ev.speakers.map((name, i) => (
                <li key={name} data-badge className="flex items-center gap-3 rounded-[16px] bg-paper p-2.5 pr-4">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[0.85rem] font-extrabold ${i % 2 ? 'bg-head text-white dark:text-[#0b1824]' : 'bg-cyan text-[#0b1824]'}`}>
                    {initials(name)}
                  </span>
                  <span className="text-[0.95rem] font-bold leading-tight text-ink">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * One event opened: its photos on a dark stage with a filmstrip, beside its pass.
 */
export default function EventDialog({ ev, onClose, c, calendar }) {
  const overlay = useRef(null);
  const panel = useRef(null);
  const closeBtn = useRef(null);
  const closing = useRef(false);
  const lenis = useLenis();
  const [index, setIndex] = useState(0);
  const titleId = `event-dialog-title-${ev.id}`;
  const n = ev.images.length;

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus({ preventScroll: true });
    let tl;
    if (!reducedMotion()) {
      // Every tween states where it ends, so running twice can never leave anything hidden.
      const p = panel.current;
      tl = gsap.timeline({ defaults: { ease: EASE.out } })
        .fromTo(overlay.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, 0)
        .fromTo(p, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.04)
        .fromTo(p.querySelector('[data-pass]'), { y: 50, rotate: -3 }, { y: 0, rotate: 0, duration: 0.9, ease: 'back.out(1.4)' }, 0.18)
        .fromTo(p.querySelectorAll('[data-badge]'), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.05 }, 0.45)
        .fromTo(p.querySelector('[data-stamp]'), { scale: 2.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'back.out(2.4)' }, 0.6);
    }
    return () => {
      tl?.progress(1).kill();
      lenis?.start();
      document.body.style.overflow = prevOverflow;
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus({ preventScroll: true });
    };
    // Runs once per opened event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reducedMotion()) {
      onClose();
      return;
    }
    gsap.to(panel.current, { y: 40, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
    gsap.to(overlay.current, { autoAlpha: 0, duration: 0.35, delay: 0.05, onComplete: onClose });
  }, [onClose]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'ArrowRight' && n > 1) setIndex((i) => (i + 1) % n);
    if (e.key === 'ArrowLeft' && n > 1) setIndex((i) => (i - 1 + n) % n);
    if (e.key === 'Tab') {
      const nodes = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return createPortal(
    <div
      ref={overlay}
      className="fixed inset-0 z-[1000] flex bg-[rgba(8,16,28,0.62)] backdrop-blur-[3px] md:p-4 lg:p-6"
      onMouseDown={(e) => { if (e.target === overlay.current) close(); }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className="relative mx-auto flex h-full w-full max-w-[1520px] flex-col overflow-hidden bg-paper shadow-[0_40px_120px_-30px_rgba(0,0,0,0.55)] md:rounded-[28px]"
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={close}
          className="absolute right-4 top-4 z-10 inline-flex h-11 items-center gap-2 rounded-full bg-paper-2 pl-3.5 pr-4 text-[0.95rem] font-bold text-ink shadow-[0_8px_20px_-10px_rgba(0,0,0,0.4)] transition-[background-color,transform] duration-300 hover:bg-paper-3 active:scale-95 md:right-6 md:top-6"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {c.close}
        </button>

        <div className="flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:overflow-hidden" data-lenis-prevent>
          <div className="h-[58svh] min-w-0 lg:h-full">
            <Stage images={ev.images} title={ev.title} objectPosition={ev.objectPosition} c={c} index={index} setIndex={setIndex} />
          </div>

          <div className="px-4 pb-10 pt-6 md:px-10 md:pt-24 lg:overflow-y-auto lg:px-12 lg:pb-14" data-lenis-prevent>
            <Pass ev={ev} c={c} titleId={titleId} />
            {(ev.url || calendar) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {calendar && <Button href={calendar} size="md">{c.addToCalendar}</Button>}
                {ev.url && <Button href={ev.url} variant="secondary" size="md">{c.externalPost}</Button>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
