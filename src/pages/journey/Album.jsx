import { useEffect, useMemo, useRef, useState } from 'react';
import Logo from '../../brand/Logo';
import Button from '../../components/ui/Button';
import { T, Img, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import { useScrollTo } from '../../lib/SmoothScroll';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { copy } from './copy';
import { CTA_ROUTE, DEFAULT_OBJECT_POSITION, yearOf, dateKey } from './data';

/**
 * The clan's story as a photo album. On wide screens the closed hardcover sits in the
 * middle of the screen; scrolling opens the cover and turns the pages one by one, two
 * milestones per spread. Phones get a one-page album whose pages turn the same way.
 * In the inline editor, and with reduced motion, every page is laid out open instead.
 */

function useWide() {
  const query = '(min-width: 1024px)';
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

/** Paper with the gutter's shade on the spine side. */
function Paper({ side = 'right', className = '', children }) {
  const shade = side === 'left'
    ? 'bg-[linear-gradient(to_left,rgba(18,48,79,0.13),rgba(18,48,79,0)_9%)]'
    : side === 'right'
      ? 'bg-[linear-gradient(to_right,rgba(18,48,79,0.13),rgba(18,48,79,0)_9%)]'
      : '';
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#fbfdfe] text-[#12304f] [container-type:inline-size] dark:bg-[#132536] dark:text-[#e6f2f7] ${className}`}>
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 z-10 ${shade}`} />
      {children}
    </div>
  );
}

function Cover({ c, years }) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1e3762] p-[8cqw] text-white [container-type:inline-size]">
      {/* cloth grain and the board's bevel */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.18] [background:repeating-linear-gradient(45deg,rgba(255,255,255,0.08)_0_2px,transparent_2px_5px)]" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-[4cqw] rounded-[2cqw] border-2 border-white/15" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[5cqw] bg-[linear-gradient(to_right,rgba(0,0,0,0.35),transparent)]" />
      <Logo variant="symbol" decorative className="relative w-[26cqw]" style={{ '--mark-ink': '#ffffff', '--mark-ring': '#1e3762' }} />
      <div className="relative">
        <p className="text-[4cqw] font-bold text-white/70">{c.albumOf}</p>
        <p className="mt-[2cqw] text-[15cqw] font-extrabold leading-[0.9] tracking-[-0.05em] text-cyan">{c.albumTitle}</p>
        <p className="mt-[4cqw] inline-flex rounded-full bg-white/10 px-[4cqw] py-[1.6cqw] text-[4cqw] font-bold tabular">{years}</p>
      </div>
      <p className="relative flex items-center gap-[2cqw] text-[3.6cqw] font-semibold text-white/75">
        <span aria-hidden="true" className="grid h-[8cqw] w-[8cqw] place-items-center rounded-full bg-white/10">↓</span>
        {c.albumHint}
      </p>
    </div>
  );
}

function Dedication({ c, side }) {
  return (
    <Paper side={side} className="bg-paper-3 dark:bg-[#0f2030]">
      <div className="flex h-full flex-col items-center justify-center gap-[5cqw] px-[12cqw] text-center">
        <img src="/images/hero/mascot-640.webp" alt="" loading="lazy" className="w-[34cqw] drop-shadow-[0_18px_24px_rgba(18,48,79,0.25)]" />
        <p className="text-[6cqw] font-extrabold leading-[1.1] tracking-[-0.04em] text-head">{c.dedication}</p>
        <p className="text-[3.6cqw] font-semibold text-ink-2">{c.dedicationSign}</p>
      </div>
    </Paper>
  );
}

/** One milestone: the photo held by four corners, the stamp, and the story written under it. */
function Moment({ ev, idx, pos, n, side, lang }) {
  const tilt = pos % 2 ? 'rotate-[1.4deg]' : 'rotate-[-1.4deg]';
  return (
    <Paper side={side}>
      <div className="flex h-full flex-col px-[7cqw] pb-[5cqw] pt-[7cqw]">
        <div className={`relative ${tilt}`}>
          <div className={`relative aspect-[16/10] overflow-hidden shadow-[0_10px_20px_-12px_rgba(18,48,79,0.5)] ${/\.svg$/.test(ev.image || '') ? '' : 'lg:aspect-[4/3]'} ${ev.fit === 'contain' ? 'bg-white' : 'bg-paper-3'}`}>
            <Img
              ck={`${lang}.journeyPage.event${idx}.image`}
              src={ev.image}
              alt=""
              style={{ objectPosition: ev.objectPosition || DEFAULT_OBJECT_POSITION }}
              className={`absolute inset-0 h-full w-full ${ev.fit === 'contain' ? 'object-contain p-[6%]' : 'object-cover'}`}
            />
          </div>
          {/* photo corners */}
          {['-left-[1.2cqw] -top-[1.2cqw]', '-right-[1.2cqw] -top-[1.2cqw] rotate-90', '-bottom-[1.2cqw] -right-[1.2cqw] rotate-180', '-bottom-[1.2cqw] -left-[1.2cqw] -rotate-90'].map((spot) => (
            <span key={spot} aria-hidden="true" className={`absolute h-[6cqw] w-[6cqw] bg-[#1e3762] [clip-path:polygon(0_0,100%_0,0_100%)] ${spot}`} />
          ))}
          {ev.tag && (
            <span className={`absolute -top-[3cqw] rounded-[1.6cqw] border-[0.6cqw] border-head bg-[#fbfdfe]/90 px-[2.4cqw] py-[0.6cqw] text-[3cqw] font-extrabold uppercase tracking-[0.06em] text-head dark:bg-[#132536]/90 ${pos % 2 ? 'left-[8cqw] -rotate-[8deg]' : 'right-[8cqw] rotate-[7deg]'}`}>
              <T k={`journeyPage.event${idx}.tag`} fb={ev.tag} />
            </span>
          )}
        </div>
        <p className="mt-[6cqw] text-[3.4cqw] font-bold text-head"><T k={`journeyPage.event${idx}.date`} fb={ev.date} /></p>
        <h3 className="mt-[1.4cqw] text-[5.4cqw] font-extrabold leading-[1.05] tracking-[-0.04em]"><T k={`journeyPage.event${idx}.title`} fb={ev.title} /></h3>
        <T k={`journeyPage.event${idx}.description`} fb={ev.description} as="p" multiline className="mt-[2.4cqw] whitespace-pre-line text-[3.15cqw] leading-[1.5] text-ink-2" />
        <p className={`mt-auto pt-[3cqw] text-[3cqw] font-bold tabular text-ink-3 ${side === 'left' ? 'text-left' : 'text-right'}`}>{pos + 1} / {n}</p>
      </div>
    </Paper>
  );
}

function Waiting({ c, side }) {
  return (
    <Paper side={side}>
      <div className="flex h-full flex-col items-center justify-center gap-[5cqw] px-[10cqw] text-center">
        <span className="grid aspect-[16/10] w-full place-items-center rounded-[2cqw] border-[0.5cqw] border-dashed border-ink/20 text-[14cqw] font-extrabold text-ink/15">+</span>
        <p className="text-[4cqw] font-bold text-ink-2">{c.waiting}</p>
      </div>
    </Paper>
  );
}

function TheEnd({ c, side }) {
  return (
    <Paper side={side}>
      <div className="flex h-full flex-col justify-center gap-[5cqw] px-[10cqw]">
        <p className="text-[11cqw] font-extrabold leading-[0.95] tracking-[-0.05em] text-head">{c.toBeContinued}</p>
        <p className="text-[4.2cqw] leading-[1.45] text-ink">{c.nextPage}</p>
        <div><Button to={CTA_ROUTE} size="lg">{c.writeIt}</Button></div>
      </div>
    </Paper>
  );
}

export default function Album({ events }) {
  const { lang, isEditing } = useT();
  const { getContent } = useCMS();
  const c = copy[lang] || copy.en;
  const wide = useWide();
  const root = useRef(null);
  const stage = useRef(null);
  const tlRef = useRef(null);
  const scrollTo = useScrollTo();
  const [step, setStep] = useState(0);
  const [still, setStill] = useState(false);
  useEffect(() => setStill(reducedMotion()), []);

  const n = events.length;
  // Milestones in date order; each keeps its index, which its CMS keys are built from.
  const ordered = useMemo(() => events
    .map((ev, idx) => ({ ev, idx, date: getContent(`${lang}.journeyPage.event${idx}.date`, ev.date) }))
    .sort((a, b) => dateKey(a.date) - dateKey(b.date) || a.idx - b.idx), [events, lang, getContent]);
  const years = useMemo(() => ordered.map((o) => yearOf(o.date)), [ordered]);
  const span = years.filter(Boolean);
  const yearsLabel = span.length ? `${span[0]} – ${span[span.length - 1]}` : '';

  // Pages after the cover: the dedication, one per milestone, a waiting page to keep spreads even, the end.
  const pages = useMemo(() => {
    const p = [{ kind: 'dedication' }, ...ordered.map((o, pos) => ({ kind: 'moment', ev: o.ev, idx: o.idx, pos }))];
    if (wide && (p.length + 1) % 2) p.push({ kind: 'waiting' });
    p.push({ kind: 'end' });
    return p;
  }, [ordered, wide]);

  const render = (p, side) => {
    if (!p) return null;
    if (p.kind === 'dedication') return <Dedication c={c} side={side} />;
    if (p.kind === 'moment') return <Moment ev={p.ev} idx={p.idx} pos={p.pos} n={n} side={side} lang={lang} />;
    if (p.kind === 'waiting') return <Waiting c={c} side={side} />;
    return <TheEnd c={c} side={side} />;
  };

  // Leaves that turn. Wide: the cover backs the dedication, then each leaf holds a right page
  // on its front and the next left page on its back. Phone: the cover, then one page per leaf.
  const leaves = useMemo(() => {
    if (wide) {
      const out = [{ front: { kind: 'cover' }, back: pages[0] }];
      for (let k = 1; 2 * k < pages.length - 1; k += 1) out.push({ front: pages[2 * k - 1], back: pages[2 * k] });
      return out;
    }
    return [{ front: { kind: 'cover' } }, ...pages.slice(0, -1).map((p) => ({ front: p }))];
  }, [pages, wide]);
  const base = pages[pages.length - 1];
  const L = leaves.length;

  // The first step that shows each year (for the year dividers).
  const yearTabs = useMemo(() => {
    const seen = new Map();
    years.forEach((y, idx) => { if (y && !seen.has(y)) seen.set(y, idx); });
    return [...seen.entries()].map(([y, idx]) => ({ y, step: wide ? Math.floor((idx + 3) / 2) : idx + 2 }));
  }, [years, wide]);
  const currentYear = step === 0 ? null : [...yearTabs].reverse().find((t) => t.step <= step)?.y;

  const animated = !isEditing && !still;
  const LEAD = 0.25;
  const TURN = 1;
  const HOLD = 0.55;

  useGSAP(() => {
    if (!animated) return undefined;
    const book = stage.current.querySelector('[data-book]');
    const els = [...stage.current.querySelectorAll('[data-leaf]')];
    const board = stage.current.querySelector('[data-board-left]');
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: root.current,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 0.85 * (L + 0.6))}`,
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
      onUpdate() {
        let s = 0;
        els.forEach((el, k) => {
          const turned = gsap.getProperty(el, 'rotationY') < -90;
          if (turned) s += 1;
          el.style.zIndex = turned ? String(k + 1) : String(2 * L - k);
        });
        setStep((prev) => (prev === s ? prev : s));
      },
    });
    tl.to({}, { duration: LEAD });
    els.forEach((el, k) => {
      const at = LEAD + k * (TURN + HOLD);
      tl.to(el, { rotationY: -180, duration: TURN }, at);
      // the light leaves the page as it lifts, and comes back as it lands
      const [front, back] = el.querySelectorAll('[data-shade]');
      if (front) tl.to(front, { opacity: 0.28, duration: TURN / 2, ease: 'power1.in' }, at);
      if (back) tl.fromTo(back, { opacity: 0.28 }, { opacity: 0, duration: TURN / 2, ease: 'power1.out' }, at + TURN / 2);
      if (k === 0 && wide) {
        tl.fromTo(book, { xPercent: -25 }, { xPercent: 0, duration: TURN }, at);
        if (board) tl.fromTo(board, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, at + TURN / 2);
      }
      tl.to({}, { duration: HOLD }, at + TURN);
    });
    tlRef.current = tl;
    return () => { tlRef.current = null; };
  }, { scope: root, dependencies: [animated, wide, L, lang], revertOnUpdate: true });

  // Scroll so that `s` leaves have turned and the spread rests in the middle of its hold.
  const goTo = (s) => {
    const tl = tlRef.current;
    const st = tl?.scrollTrigger;
    if (!st) return;
    const t = LEAD + s * (TURN + HOLD) - HOLD / 2;
    scrollTo(st.start + (st.end - st.start) * Math.min(1, t / tl.duration()), { offset: 0 });
  };

  if (!animated) {
    // The album laid open: the cover, then every page, two to a row on wide screens.
    return (
      <section aria-label={c.albumTitle} className="shell pb-[clamp(96px,11vw,180px)]">
        <ol className="mx-auto grid max-w-[1100px] gap-6 lg:grid-cols-2 lg:gap-0">
          <li className="aspect-[3/4] overflow-hidden rounded-[18px] lg:rounded-r-none"><Cover c={c} years={yearsLabel} /></li>
          {pages.map((p, i) => (
            <li key={i} className="aspect-[3/4] overflow-hidden rounded-[18px] shadow-[0_20px_40px_-30px_rgba(18,48,79,0.5)] lg:rounded-none">{render(p, i % 2 ? 'right' : 'left')}</li>
          ))}
        </ol>
      </section>
    );
  }

  const pageW = wide ? 'w-[min(calc(var(--ph)*0.74),47vw)]' : 'w-[min(92vw,470px)]';
  const pageH = wide ? 'h-[var(--ph)]' : 'h-[min(76svh,720px)]';

  return (
    <section ref={root} aria-label={c.albumTitle} className="relative h-[100svh] overflow-hidden">
      <div ref={stage} className="flex h-full flex-col items-center justify-center gap-[clamp(18px,3svh,32px)] pt-[calc(var(--nav-h)*0.6)] [--ph:min(80svh,940px)]">
        <div className="[perspective:2400px]">
          <div data-book className="relative flex">
            {/* the boards behind the pages */}
            {wide && <span data-board-left aria-hidden="true" className="absolute -inset-y-[10px] left-[-10px] right-1/2 rounded-l-[16px] bg-[#1e3762] opacity-0" />}
            <span aria-hidden="true" className={`absolute -inset-y-[10px] right-[-10px] rounded-r-[16px] bg-[#1e3762] shadow-[0_50px_90px_-40px_rgba(18,48,79,0.7)] ${wide ? 'left-1/2' : 'left-0'}`} />
            {/* the edges of the pages still to come */}
            <span aria-hidden="true" className="absolute -right-[6px] bottom-[5px] top-[5px] w-[6px] rounded-r-[3px] bg-[repeating-linear-gradient(to_bottom,#ffffff_0_2px,#d6e7ee_2px_3px)]" />
            {wide && <span aria-hidden="true" className={`${pageW} ${pageH} block`} />}
            <div className={`relative ${pageW} ${pageH}`}>
              {/* the last page lies under every leaf */}
              <div className="absolute inset-0">{render(base, 'right')}</div>
              {leaves.map((leaf, k) => (
                <div
                  key={k}
                  data-leaf
                  className="absolute inset-0 origin-left [transform-style:preserve-3d]"
                  style={{ zIndex: 2 * L - k }}
                >
                  <div className="absolute inset-0 [backface-visibility:hidden]">
                    {leaf.front.kind === 'cover' ? <Cover c={c} years={yearsLabel} /> : render(leaf.front, 'right')}
                    <span data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[#12304f] opacity-0" />
                  </div>
                  <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    {leaf.back ? render(leaf.back, 'left') : <Paper side="none" className="bg-paper-3" />}
                    <span data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-[#12304f] opacity-0" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* the year dividers */}
        <nav aria-label={c.yearsLabel} className="flex flex-wrap justify-center gap-2 px-4">
          {yearTabs.map((t) => {
            const on = t.y === currentYear;
            return (
              <button
                key={t.y}
                type="button"
                onClick={() => goTo(t.step)}
                aria-current={on ? 'true' : undefined}
                className={`h-10 rounded-full px-4 text-[0.95rem] font-extrabold tabular transition-[background-color,color,transform] duration-300 active:scale-[0.96] ${on ? 'bg-head text-white dark:text-[#0b1824]' : 'bg-paper-2 text-ink hover:bg-paper-3'}`}
              >
                {t.y}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
