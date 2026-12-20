import { useRef, useState } from 'react';
import { T, useT } from '../../lib/content';
import Link from '../../components/ui/Link';
import Button from '../../components/ui/Button';
import { Eyebrow, Headline, RoundArrow, useBrandMotion } from '../../brand/kit';
import { gsap, useGSAP } from '../../lib/motion';
import { Pictogram, SERVICE_STATES, morphTo } from './ServicesPictograms';

const SLUGS = ['web', 'cybersec', 'mobile', 'design'];
const COPY = {
  en: { eyebrow: 'What we do', start: 'Start this project', scroll: 'Scroll to turn the mark' },
  fr: { eyebrow: 'Ce que nous faisons', start: 'Démarrer ce projet', scroll: 'Faites défiler pour transformer le logo' },
};

/**
 * Services: one mark, four crafts. The pieces of our logo sit on a white disc and, as you
 * scroll, rebuild themselves into each service in turn (a browser, a shield, a phone, a pen).
 * The name rolls in like a counter, a dot travels round the disc, and the button follows.
 * Phones, reduced motion and the editor get the four as plain cards.
 */
export default function Services() {
  const root = useRef(null);
  const stage = useRef(null);
  const [active, setActive] = useState(0);
  const { tr, lang, isEditing } = useT();
  const copy = COPY[lang] || COPY.en;
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing) return undefined;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const el = stage.current;
      const q = (s) => el.querySelector(s);
      const qa = (s) => el.querySelectorAll(s);
      const svg = q('[data-morph] svg');
      const proxy = { ...{ x: 0, y: 0, rx: 0, ry: 0, rot: 0, ring: 0 } };
      // Start the proxy from the first state's head, read back from the drawn ellipse.
      const head = svg.querySelector('[data-p="head"]');
      const shape = svg.querySelector('[data-p="head-shape"]');
      const m = head.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/);
      Object.assign(proxy, { x: +m[1], y: +m[2], rot: +m[3], rx: +shape.getAttribute('rx'), ry: +shape.getAttribute('ry'), ring: +shape.getAttribute('stroke-width') });

      const descs = qa('[data-desc]');
      const tl = gsap.timeline({
        defaults: { ease: 'xc.inOut' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2.6}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
        onUpdate: () => setActive(Math.min(3, Math.floor(tl.time() + 0.1))),
      });
      gsap.set([...descs].slice(1), { autoAlpha: 0, y: 16 });
      for (let i = 0; i < 3; i += 1) {
        const at = 0.5 + i;
        morphTo(tl, svg, proxy, SERVICE_STATES[i + 1], at, 0.8);
        tl.to(q('[data-track]'), { yPercent: -25 * (i + 1), duration: 0.8 }, at)
          .to(descs[i], { autoAlpha: 0, y: -16, duration: 0.35 }, at)
          .to(descs[i + 1], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.35)
          .to(q('[data-orbit]'), { rotate: 90 * (i + 1), duration: 0.8 }, at)
          .to(q('[data-disc]'), { scale: 0.93, duration: 0.4, ease: 'power2.inOut', yoyo: true, repeat: 1 }, at);
      }
      tl.to({}, { duration: 0.4 }, 3.3);
      return () => setActive(0);
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [isEditing, lang] });

  const titleCls = 'text-[clamp(2.6rem,4.2vw,4.6rem)] font-extrabold leading-[1] tracking-[-0.05em] text-head';

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="pt-[clamp(90px,11vw,170px)]">
      <div className="shell grid gap-y-6 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gap)]">
        <T k="features.badge" as="p" className="sr-only" />
        <div className="lg:col-span-7">
          <Eyebrow className="mb-5">{copy.eyebrow}</Eyebrow>
          <Headline
            id="services-title"
            text={tr('features.title')}
            className="t-display max-w-[11ch]"
            editable={<T id="services-title" k="features.title" as="h2" className="t-display" />}
          />
        </div>
        <T data-rise k="features.subtitle" as="p" className="t-lead max-w-[30ch] text-ink lg:col-span-4 lg:col-start-9 lg:pb-3" />
      </div>

      {/* Large screens: the morphing mark */}
      <div ref={stage} className={`hidden h-[100svh] min-h-[640px] items-center ${isEditing ? '' : 'motion-safe:lg:flex'}`}>
        <div className="shell grid w-full grid-cols-12 items-center gap-x-[var(--gap)]">
          <div className="relative col-span-6 flex justify-center">
            <div data-disc className="relative grid aspect-square w-[min(40vw,72svh,600px)] place-items-center rounded-full bg-paper-2">
              {/* The orbit: four stops, and the dot that travels between them */}
              <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute -inset-[7%] h-[114%] w-[114%] text-head">
                <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.5" strokeDasharray="0.8 2.4" strokeLinecap="round" />
                {[[50, 2], [98, 50], [50, 98], [2, 50]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="currentColor" fillOpacity="0.45" />)}
              </svg>
              <div data-orbit aria-hidden="true" className="absolute -inset-[7%]">
                <span className="absolute left-1/2 top-0 block h-[4.4%] w-[4.4%] -translate-x-1/2 -translate-y-[6%] rounded-full bg-head ring-[5px] ring-paper" />
              </div>
              <div data-morph className="w-[64%]">
                <Pictogram state={SERVICE_STATES[0]} ground="var(--paper-2)" className="h-auto w-full" />
              </div>
            </div>
          </div>

          <div className="col-span-5 col-start-8">
            {/* The four names as stops */}
            <ol className="flex flex-wrap gap-2" aria-label={copy.eyebrow}>
              {SLUGS.map((slug, i) => (
                <li key={slug}>
                  <span className={`inline-flex h-9 items-center rounded-full px-4 text-[0.9rem] font-semibold transition-colors duration-300 ${active === i ? 'bg-head text-white dark:text-[#0b1824]' : 'bg-paper-2 text-ink-2'}`}>
                    <T k={`features.items.${i}.tag`} />
                  </span>
                </li>
              ))}
            </ol>

            {/* The name, rolling like a counter */}
            <div className="mt-8 h-[2.05em] overflow-hidden text-[clamp(2.6rem,4.2vw,4.6rem)]">
              <div data-track className="flex flex-col">
                {SLUGS.map((slug, i) => (
                  <h3 key={slug} className={`flex h-[2.05em] items-end ${titleCls}`} style={{ fontSize: '1em' }}>
                    <T k={`features.items.${i}.title`} />
                  </h3>
                ))}
              </div>
            </div>

            <div className="mt-6 grid">
              {SLUGS.map((slug, i) => (
                <T key={slug} data-desc k={`features.items.${i}.description`} as="p" className="t-lead max-w-[38ch] text-ink [grid-area:1/1]" />
              ))}
            </div>
            <div className="mt-9 flex items-center gap-6">
              <Button to={`/start-project?service=${SLUGS[active]}`}>{copy.start}</Button>
              <span className="text-[0.95rem] font-medium text-ink-2">{copy.scroll}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Phones, reduced motion, the editor: four cards */}
      <ul className={`shell mt-[clamp(40px,5vw,72px)] grid gap-3 pb-[clamp(90px,11vw,170px)] md:grid-cols-2 md:gap-[var(--gap)] ${isEditing ? '' : 'motion-safe:lg:hidden'}`}>
        {SLUGS.map((slug, i) => (
          <li key={slug} data-rise>
            <Link to={`/start-project?service=${slug}`} className="group flex h-full flex-col gap-6 rounded-[var(--r-card)] bg-paper-2 p-6 transition-transform duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 md:p-8">
              <span className="flex items-start justify-between gap-4">
                <span className="w-[clamp(84px,20vw,120px)]"><Pictogram state={SERVICE_STATES[i]} ground="var(--paper-2)" className="h-auto w-full" /></span>
                <RoundArrow className="w-12" />
              </span>
              <span>
                <T k={`features.items.${i}.tag`} as="span" className="block text-[0.95rem] font-medium text-ink-2" />
                <span className="mt-1 block text-[clamp(1.8rem,5vw,2.4rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-head"><T k={`features.items.${i}.title`} /></span>
                <T k={`features.items.${i}.description`} as="span" className="t-body mt-3 block text-ink" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
