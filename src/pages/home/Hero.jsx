import { useRef } from 'react';
import { T, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import EditableImage from '../../components/cms/EditableImage';
import Button from '../../components/ui/Button';
import { withSparkStop } from '../../brand/Spark';
import { Doodle } from '../../brand/kit';
import { gsap, useGSAP, reducedMotion, finePointer } from '../../lib/motion';

/**
 * The woman at her laptop, cut out on a transparent ground, beside the slogan.
 * Editable in the CMS (one picture for both languages).
 */
const PERSON = {
  key: 'en.hero.person',
  src: '/images/hero/person-1200.webp',
  set: '/images/hero/person-640.webp 583w, /images/hero/person-1200.webp 1197w',
};

const COPY = {
  en: {
    tagline: 'Websites, apps and security for ambitious businesses.',
  },
  fr: {
    tagline: 'Sites web, applications et sécurité pour les entreprises ambitieuses.',
  },
};


/** The slogan, word by word, all in the headline blue. */
function Slogan({ className }) {
  const { tr } = useT();
  const { isEditing } = useCMS();
  if (isEditing) return <T id="hero-title" k="hero.slogan" as="h1" className={className} />;
  const parts = tr('hero.slogan').trimEnd().split(/(\s+)/);
  const last = parts.length - 1;
  return (
    <h1 id="hero-title" className={className}>
      {parts.map((p, i) => (/^\s*$/.test(p) ? p : (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] pr-[0.03em] -mb-[0.12em] align-top">
          <span className="xc-word inline-block whitespace-nowrap">{i === last ? withSparkStop(p) : p}</span>
        </span>
      )))}
    </h1>
  );
}

/** The cut-out, in our two sizes unless the CMS has swapped in another picture. */
function Person({ sizes }) {
  const { getContent } = useCMS();
  const custom = getContent(PERSON.key, PERSON.src) !== PERSON.src;
  return (
    <EditableImage
      contentKey={PERSON.key}
      src={PERSON.src}
      srcSet={custom ? undefined : PERSON.set}
      sizes={sizes}
      alt=""
      loading="eager"
      fetchpriority="high"
      decoding="async"
      className="h-full w-full object-contain object-bottom"
    />
  );
}

export default function Hero() {
  const root = useRef(null);
  const { isEditing } = useCMS();
  const { lang } = useT();
  const copy = COPY[lang] || COPY.en;
  const introPlaying = typeof window !== 'undefined' && window.__xcIntroPlaying;

  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const el = root.current;
    const q = (s) => el.querySelectorAll(s);
    const delay = introPlaying ? 2.7 : 0.15;

    // 1. Entrance: the line, then the words rise; the woman comes up; the strokes draw on.
    const tl = gsap.timeline({ delay, defaults: { ease: 'expo.out' } })
      .from(q('.xc-word'), { yPercent: 110, duration: 1.1, stagger: 0.06 }, 0.1)
      .from(q('[data-hero-person]'), { y: 50, autoAlpha: 0, duration: 1.3 }, 0.3)
      .from(q('[data-hero-fade]'), { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.6);
    q('[data-hero-doodle] path').forEach((p, i) => {
      const len = p.getTotalLength();
      tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, 1.1 + i * 0.12);
    });

    // 2. Scroll: the hero holds while the next section slides over it.
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true, pin: true, pinSpacing: false } })
      .to(q('[data-hero-copy]'), { yPercent: -20, autoAlpha: 0, ease: 'none' }, 0)
      .to(q('[data-hero-stage]'), { yPercent: 6, scale: 0.95, transformOrigin: '50% 100%', ease: 'none' }, 0);

    // 3. The woman leans a touch toward the cursor (mouse and trackpad only).
    if (!finePointer()) return undefined;
    const move = q('[data-hero-move]')[0];
    const x = gsap.quickTo(move, 'x', { duration: 1, ease: 'power3.out' });
    const y = gsap.quickTo(move, 'y', { duration: 1, ease: 'power3.out' });
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      x(((e.clientX - r.left) / r.width - 0.5) * 16);
      y(((e.clientY - r.top) / r.height - 0.5) * 8);
    };
    const onLeave = () => { x(0); y(0); };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section
      ref={root}
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[680px] overflow-hidden bg-paper text-ink"
    >
      <div className="shell relative grid h-full grid-rows-[auto_1fr] gap-4 pb-[clamp(16px,3svh,40px)] pt-[calc(var(--nav-h)+clamp(24px,7svh,110px))] lg:grid-cols-12 lg:grid-rows-1 lg:gap-[var(--gap)] lg:pt-[calc(104px+clamp(16px,4svh,64px))]">
        <div data-hero-copy className="relative z-10 flex flex-col lg:col-span-7 lg:justify-center">
          <Slogan
            className={`max-w-[10ch] font-[family-name:var(--font-display)] font-extrabold leading-[0.95] tracking-[-0.055em] text-head lg:mt-6 ${
              lang === 'fr'
                ? 'text-[clamp(2.9rem,12.4vw,5rem)] lg:text-[clamp(4.4rem,7.6vw,8.6rem)]'
                : 'text-[clamp(3.2rem,14vw,5.6rem)] lg:text-[clamp(4.8rem,8.4vw,9.6rem)]'
            }`}
          />
          <T data-hero-fade k="hero.tagline" fb={copy.tagline} as="p" className="mt-6 max-w-[34rem] text-[clamp(1.08rem,1.45vw,1.4rem)] leading-[1.5] tracking-[-0.015em] text-ink lg:mt-9" />
          <div data-hero-fade className="mt-7 flex flex-wrap items-center gap-4 lg:mt-10">
            <Button to="/start-project" size="lg"><T k="hero.startProject" /></Button>
          </div>
        </div>

        <div data-hero-stage className="relative min-h-0 lg:col-span-5">
          <div
            data-hero-person
            aria-hidden={isEditing ? undefined : 'true'}
            className={`absolute inset-0 ${isEditing ? '' : 'pointer-events-none'}`}
          >
            <div data-hero-move className="h-full w-full [&>.cms-editable-image]:h-full">
              <Person sizes="(min-width: 1024px) 40vw, 90vw" />
            </div>
          </div>
          <span data-hero-doodle className="absolute left-[2%] top-[42%] w-[clamp(34px,4vw,60px)] lg:-left-[4%] lg:top-[46%]">
            <Doodle kind="burst" className="w-full" />
          </span>
          <span data-hero-doodle className="absolute right-[4%] top-[8%] w-[clamp(34px,3.4vw,54px)] lg:top-[12%]">
            <Doodle kind="spark" className="w-full text-head" />
          </span>
        </div>
      </div>
    </section>
  );
}
