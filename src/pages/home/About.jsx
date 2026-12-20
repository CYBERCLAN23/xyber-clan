import { useRef } from 'react';
import { T, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import EditableImage from '../../components/cms/EditableImage';
import { Doodle, Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { gsap, useGSAP, reducedMotion, finePointer } from '../../lib/motion';

const PILLARS = [1, 2, 3];
const EYEBROW = { en: 'Who we are · Since 2022', fr: 'Qui sommes-nous · Depuis 2022' };
const HELLO = { en: 'Hi, I’m Moshi!', fr: 'Salut, moi c’est Moshi !' };

/** Where each speech bubble sits around Moshi on large screens, and which way its tail points. */
const BUBBLES = [
  'lg:absolute lg:left-[3%] lg:top-[14%] lg:w-[27%]',
  'lg:absolute lg:right-[3%] lg:top-[10%] lg:w-[25%]',
  'lg:absolute lg:right-[3%] lg:bottom-[12%] lg:w-[25%]',
];
const TAILS = [
  'lg:-right-2 lg:top-1/2 lg:-translate-y-1/2',
  'lg:-left-2 lg:top-1/2 lg:-translate-y-1/2',
  'lg:-left-2 lg:top-1/3',
];

const MOSHI = {
  key: 'en.about.moshi',
  src: '/images/hero/mascot-1200.webp',
  set: '/images/hero/mascot-640.webp 533w, /images/hero/mascot-1200.webp 1145w',
};

/**
 * About: who we are, told by Moshi, our mascot in his suit. He drops onto a white stage,
 * says hello, and our three values pop up around him as speech bubbles. He sways while
 * idle and turns a little toward the cursor.
 */
export default function About() {
  const root = useRef(null);
  const stage = useRef(null);
  const { lang, tr } = useT();
  const { isEditing, getContent } = useCMS();
  useBrandMotion(root, [lang]);
  const custom = getContent(MOSHI.key, MOSHI.src) !== MOSHI.src;

  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const el = stage.current;
    const q = (s) => el.querySelectorAll(s);

    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 72%', once: true } })
      .from(q('[data-disc]'), { scale: 0, duration: 1, ease: 'back.out(1.4)' }, 0)
      .from(q('[data-moshi]'), { yPercent: -60, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 0.15)
      .to(q('[data-moshi]'), { scaleY: 0.92, scaleX: 1.05, transformOrigin: '50% 100%', duration: 0.12, ease: 'power1.out' }, 0.85)
      .to(q('[data-moshi]'), { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' }, 0.97)
      .from(q('[data-hello]'), { scale: 0, transformOrigin: '0% 100%', duration: 0.6, ease: 'back.out(2)' }, 1.05)
      .from(q('[data-bubble]'), { scale: 0.4, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.18 }, 1.3);
    q('[data-stage-doodle] path').forEach((p, i) => {
      const len = p.getTotalLength();
      tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, 1.2 + i * 0.1);
    });

    // Idle: a gentle sway from his feet, the disc's ring turns, the bubbles float.
    gsap.to(q('[data-moshi-sway]'), { rotate: 2.5, transformOrigin: '50% 100%', duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 });
    gsap.to(q('[data-ring]'), { rotate: 360, duration: 40, ease: 'none', repeat: -1 });
    q('[data-bubble-float]').forEach((b, i) => gsap.to(b, { y: -8, duration: 2.4 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2 + i * 0.3 }));

    if (!finePointer()) return undefined;
    const look = q('[data-moshi-look]')[0];
    const rx = gsap.quickTo(look, 'rotate', { duration: 0.8, ease: 'power3.out' });
    const xx = gsap.quickTo(look, 'x', { duration: 0.8, ease: 'power3.out' });
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const t = (e.clientX - r.left) / r.width - 0.5;
      rx(t * 8);
      xx(t * 24);
    };
    const onLeave = () => { rx(0); xx(0); };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, { scope: stage, dependencies: [isEditing] });

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="py-[clamp(100px,12vw,190px)]">
      <div className="shell grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gap)]">
        <T k="whoWeAre.badge" as="p" className="sr-only" />
        <div className="lg:col-span-7">
          <Eyebrow className="mb-5">{EYEBROW[lang] || EYEBROW.en}</Eyebrow>
          <Headline
            id="about-title"
            text={`${tr('whoWeAre.title1')} ${tr('whoWeAre.title2')}`}
            className="t-display max-w-[10ch]"
            editable={(
              <h2 id="about-title" className="t-display">
                <T k="whoWeAre.title1" as="span" className="block" /> <T k="whoWeAre.title2" as="span" className="block" />
              </h2>
            )}
          />
        </div>
        <T data-rise k="whoWeAre.subtitle" as="p" className="t-lead text-ink lg:col-span-4 lg:col-start-9 lg:pb-3" />
      </div>

      {/* The stage: Moshi in the middle, the three values around him. */}
      <div className="shell mt-[clamp(48px,6vw,90px)]">
        <div ref={stage} className="relative overflow-hidden rounded-[var(--r-panel)] bg-paper-2 px-5 pb-6 pt-10 md:px-10 lg:h-[clamp(560px,46vw,700px)] lg:p-0">
          {/* Moshi on his disc */}
          <div className="relative mx-auto h-[360px] w-full max-w-[420px] md:h-[440px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[88%] lg:max-w-none">
            <div data-disc aria-hidden="true" className="absolute bottom-[4%] left-1/2 aspect-square w-[min(88%,380px)] -translate-x-1/2 rounded-full bg-paper lg:w-[min(40%,520px)]">
              <svg data-ring viewBox="0 0 100 100" className="absolute -inset-[6%] h-[112%] w-[112%] text-head">
                <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1.2 3.2" strokeLinecap="round" />
              </svg>
            </div>
            <div data-moshi className="absolute inset-x-0 bottom-0 top-0">
              <div data-moshi-sway className="h-full w-full">
                <div data-moshi-look className="h-full w-full [&>.cms-editable-image]:h-full">
                  <EditableImage
                    contentKey={MOSHI.key}
                    src={MOSHI.src}
                    srcSet={custom ? undefined : MOSHI.set}
                    sizes="(min-width: 1024px) 30vw, 70vw"
                    alt={lang === 'fr' ? 'Moshi, la mascotte de XyberClan, en costume' : 'Moshi, the XyberClan mascot, in his suit'}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain object-bottom"
                  />
                </div>
              </div>
            </div>
            <p data-hello className="absolute left-[56%] top-[2%] rounded-[20px] rounded-bl-[6px] bg-head px-4 py-2.5 text-[0.98rem] font-bold tracking-[-0.02em] text-white shadow-[0_14px_30px_-16px_rgba(18,48,79,0.6)] dark:text-[#0b1824] lg:left-[54%] lg:top-[6%]">
              {HELLO[lang] || HELLO.en}
            </p>
            <span data-stage-doodle className="absolute left-[3%] top-[18%] w-[clamp(30px,3vw,48px)] lg:left-[31%] lg:top-[22%]">
              <Doodle kind="burst" className="w-full" />
            </span>
          </div>

          {/* The three values, as speech bubbles */}
          <ul className="relative mt-6 grid gap-3 md:grid-cols-3 lg:static lg:mt-0 lg:block">
            {PILLARS.map((n, i) => (
              <li key={n} data-bubble className={BUBBLES[i]}>
                <div data-bubble-float className="relative rounded-[var(--r-card)] bg-paper p-6 md:p-7">
                  <span aria-hidden="true" className={`absolute hidden h-5 w-5 rotate-45 rounded-[4px] bg-paper lg:block ${TAILS[i]}`} />
                  <h3 className="relative t-title text-head"><T k={`whoWeAre.card${n}Title`} /></h3>
                  <T k={`whoWeAre.card${n}Desc`} as="p" className="relative t-body mt-2 text-ink" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
