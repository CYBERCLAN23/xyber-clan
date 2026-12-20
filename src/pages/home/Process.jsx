import { useRef } from 'react';
import Button from '../../components/ui/Button';
import { Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { T, useT } from '../../lib/content';
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../../lib/motion';
import { STEP_IDS, PICTOGRAMS, processCopy } from './processData';

/* The road: a gentle S through the middle of the page, one bend per step. */
const W = 100;
const ROW = 100;
const roadPath = (n) => {
  // Through the centre of every stop, bending out between them.
  let d = `M50 0 L50 ${ROW / 2}`;
  for (let i = 0; i < n - 1; i += 1) {
    const y = i * ROW + ROW / 2;
    const dir = i % 2 ? -1 : 1;
    d += ` C${50 + dir * 16} ${y + ROW * 0.3} ${50 + dir * 16} ${y + ROW * 0.7} 50 ${y + ROW}`;
  }
  return `${d} L50 ${n * ROW}`;
};

/**
 * How we work: a road down the page. As you scroll it draws itself in blue and the head of
 * our mark rides along it, lighting each stop. The steps sit either side of the road.
 * On phones the road runs down the left edge.
 */
export default function Process() {
  const { lang, isEditing, tr } = useT();
  const copy = processCopy[lang] || processCopy.en;
  const root = useRef(null);
  useBrandMotion(root, [lang]);
  const n = STEP_IDS.length;
  const d = roadPath(n);

  useGSAP(() => {
    if (isEditing) return;
    const el = root.current;
    const road = el.querySelector('[data-road]');
    const drawn = el.querySelector('[data-drawn]');
    const rider = el.querySelector('[data-rider]');
    const box = el.querySelector('[data-route]');
    const len = drawn.getTotalLength();
    const still = reducedMotion();

    const place = (p) => {
      const pt = drawn.getPointAtLength(len * p);
      rider.style.left = `${(pt.x / W) * 100}%`;
      rider.style.top = `${(pt.y / (n * ROW)) * 100}%`;
    };
    if (still) {
      gsap.set(drawn, { strokeDasharray: 'none' });
      place(1);
    } else {
      gsap.set(drawn, { strokeDasharray: len, strokeDashoffset: len });
      place(0);
      ScrollTrigger.create({
        trigger: box, start: 'top 55%', end: 'bottom 55%', scrub: 0.5,
        onUpdate: (self) => { drawn.style.strokeDashoffset = String(len * (1 - self.progress)); place(self.progress); },
      });
    }
    road.style.visibility = 'visible';

    el.querySelectorAll('[data-step]').forEach((li, i) => {
      const dot = li.querySelector('[data-dot]');
      ScrollTrigger.create({ trigger: li, start: 'top 55%', onEnter: () => dot.classList.add('is-on'), onLeaveBack: () => dot.classList.remove('is-on') });
      if (still) return;
      gsap.from(li.querySelector('[data-card]'), {
        x: i % 2 ? 60 : -60, rotate: i % 2 ? 3 : -3, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.4)',
        scrollTrigger: { trigger: li, start: 'top 80%', once: true },
      });
      gsap.from(li.querySelectorAll('[data-pic]'), {
        scale: 0, rotate: -20, transformOrigin: '50% 50%', duration: 0.8, ease: 'back.out(1.8)', stagger: 0.05, delay: 0.25,
        scrollTrigger: { trigger: li, start: 'top 80%', once: true },
      });
    });
  }, { scope: root, dependencies: [isEditing, lang] });

  return (
    <section ref={root} aria-labelledby="process-title" className="py-[clamp(90px,11vw,170px)]">
      <header className="shell grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gap)]">
        <T k="get_started.badge" as="p" className="sr-only" />
        <div className="lg:col-span-7">
          <Eyebrow className="mb-5">{lang === 'fr' ? 'Comment ça marche' : 'How it works'}</Eyebrow>
          <Headline
            id="process-title"
            text={tr('get_started.title')}
            className="t-display max-w-[12ch]"
            editable={<T id="process-title" k="get_started.title" as="h2" className="t-display" />}
          />
        </div>
        <div data-rise className="flex flex-col items-start gap-7 lg:col-span-4 lg:col-start-9 lg:pb-3">
          <T k="get_started.subtitle" as="p" className="t-lead text-ink" />
          <Button to="/start-project"><T k="cta.primaryButton" /></Button>
        </div>
      </header>

      <div data-route className="shell relative mt-[clamp(56px,7vw,110px)]">
        {/* The road (absolute, behind): pale track, the blue drawn part, and the rider */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[calc(var(--margin)+6px)] w-[44px] lg:left-[calc(50%-60px)] lg:w-[120px]">
          <svg data-road viewBox={`0 0 ${W} ${n * ROW}`} preserveAspectRatio="none" className="invisible h-full w-full overflow-visible">
            <path d={d} fill="none" stroke="var(--paper-2)" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={d} fill="none" stroke="var(--paper)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path data-drawn d={d} fill="none" stroke="var(--head)" strokeWidth="14" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span data-rider className="absolute left-1/2 top-0 z-10 block h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand-blue,#2785B7)] ring-[6px] ring-paper shadow-[0_8px_20px_-8px_rgba(18,48,79,0.6)]">
            <span className="absolute -right-3 -top-2 block h-3 w-7 rotate-[-35deg] rounded-full bg-cyan" />
          </span>
        </div>

        <ol className="relative flex flex-col">
          {STEP_IDS.map((id, i) => {
            const Pic = PICTOGRAMS[id];
            const right = i % 2 === 1;
            return (
              <li key={id} data-step aria-label={`${copy.step} ${i + 1}`} className="relative grid min-h-[clamp(220px,22vw,300px)] items-center pl-[68px] lg:grid-cols-2 lg:pl-0">
                <span
                  data-dot
                  aria-hidden="true"
                  className="absolute left-[6px] top-1/2 z-[5] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-paper-2 text-[1rem] font-extrabold tabular text-ink transition-[background-color,color,transform] duration-500 ease-[var(--ease-spring)] lg:left-1/2 lg:-translate-x-1/2 [&.is-on]:scale-110 [&.is-on]:bg-navy [&.is-on]:text-white"
                >
                  {i + 1}
                </span>
                <div className={`${right ? 'lg:col-start-2 lg:pl-[clamp(80px,7vw,120px)]' : 'lg:pr-[clamp(80px,7vw,120px)]'}`}>
                  <div data-card className="group flex items-center gap-5 rounded-[var(--r-card)] bg-paper-2 p-6 transition-transform duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 hover:-rotate-1 md:p-8" style={{ '--paper': 'var(--paper-2)' }}>
                    <div className="hidden w-[clamp(84px,7vw,110px)] shrink-0 transition-transform duration-700 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 sm:block">
                      <Pic />
                    </div>
                    <div className="min-w-0">
                      <T k={`get_started.labels.${id}`} as="h3" className="text-[clamp(1.6rem,2.2vw,2.3rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-head" />
                      <T k={`processSteps.${id}`} fb={copy[id]} as="p" className="t-body mt-3 max-w-[40ch] text-ink" />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
