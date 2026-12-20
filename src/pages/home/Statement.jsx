import { useRef } from 'react';
import { T, useT } from '../../lib/content';
import Button from '../../components/ui/Button';
import Logo from '../../brand/Logo';
import { useBrandMotion } from '../../brand/kit';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { isHolidaySeason } from '../../utils/festive';

const COPY = {
  en: {
    whyQ: 'Why us?', whyA: 'We refine.',
    why: 'We don’t just build. We bring solid engineering and good design together, so every screen earns trust and does its job.',
    whoQ: 'Who are we?', whoA: 'Builders.',
    who: 'A team of engineers and designers from Cameroon, building websites, apps and security that make complex technology simple to use.',
    visionQ: 'The vision.', visionA: 'Raise the standard.',
    vision: 'Every business, whatever its size, deserves digital work of world-class quality: fast, secure and beautiful.',
  },
  fr: {
    whyQ: 'Pourquoi nous ?', whyA: 'Nous affinons.',
    why: 'Nous ne faisons pas que construire. Nous réunissons ingénierie solide et beau design, pour que chaque écran inspire confiance et remplisse son rôle.',
    whoQ: 'Qui sommes-nous ?', whoA: 'Des bâtisseurs.',
    who: 'Une équipe d’ingénieurs et de designers camerounais qui crée sites, applications et sécurité pour rendre la technologie complexe simple à utiliser.',
    visionQ: 'La vision.', visionA: 'Élever les standards.',
    vision: 'Chaque entreprise, quelle que soit sa taille, mérite un travail digital de classe mondiale : rapide, sûr et beau.',
  },
};

/* The stage is 4:3 on large screens, so the long bar runs corner to corner at atan(3/4). */
const ANGLE = 36.87;

/** One answer: the question in ink, the answer in blue, a short paragraph. */
function Answer({ q, a, body, k, as: Tag = 'h3', id, className = '', center = false }) {
  return (
    <div data-rise className={`flex flex-col gap-4 ${center ? 'lg:items-center lg:text-center' : ''} ${className}`}>
      <Tag id={id} className="text-[clamp(1.9rem,2.6vw,2.8rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink">
        <T k={`statement.${k}Q`} fb={q} /> <T k={`statement.${k}A`} fb={a} as="span" className="text-head" />
      </Tag>
      <T k={`statement.${k}`} fb={body} as="p" className="t-body max-w-[36ch] text-ink" />
    </div>
  );
}

/**
 * Right after the hero: the X of our mark, drawn across the whole section. A long ink bar
 * corner to corner, the short cyan stroke crossing it, and our three answers set in the
 * spaces the X leaves. The bars draw in once; nothing keeps moving.
 * On phones the X becomes a small mark above the answers.
 */
export default function Statement() {
  const root = useRef(null);
  const { lang, isEditing } = useT();
  const c = COPY[lang] || COPY.en;
  const festive = isHolidaySeason();
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const q = (s) => root.current.querySelectorAll(s);
    gsap.timeline({ scrollTrigger: { trigger: root.current.querySelector('[data-stage]'), start: 'top 70%', once: true } })
      .from(q('[data-long]'), { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0)
      .from(q('[data-short]'), { scaleX: 0, duration: 0.8, ease: 'back.out(1.6)' }, 0.75)
      .from(q('[data-sign]'), { y: 30, scale: 0.85, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)' }, 1);
  }, { scope: root, dependencies: [isEditing, lang] });

  return (
    <section
      ref={root}
      aria-labelledby="statement-title"
      className="relative z-10 rounded-t-[var(--r-panel)] bg-paper-2 py-[clamp(90px,10vw,150px)] shadow-[0_-30px_60px_-30px_rgba(18,48,79,0.25)]"
    >
      <div className="shell">
        {/* Phones: the X as a small mark */}
        <div aria-hidden="true" className="relative mb-12 h-[90px] w-[120px] lg:hidden">
          <span className="absolute left-1/2 top-1/2 block h-4 w-[150px] -translate-x-1/2 -translate-y-1/2 rotate-[36.87deg]">
            <span data-long className="block h-full w-full origin-left rounded-full bg-ink" />
          </span>
          <span className="absolute left-[70%] top-[30%] block h-4 w-[75px] -translate-x-1/2 -translate-y-1/2 -rotate-[36.87deg]">
            <span data-short className="block h-full w-full origin-left rounded-full bg-cyan" />
          </span>
        </div>

        <div data-stage className="relative mx-auto flex max-w-[1240px] flex-col gap-14 lg:block lg:aspect-[4/3]">
          {/* The X */}
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 hidden h-[clamp(40px,4vw,60px)] w-[112%] lg:block" style={{ transform: `translate(-50%, -50%) rotate(${ANGLE}deg)` }}>
            <span data-long className="block h-full w-full origin-left rounded-full bg-ink" />
          </span>
          <span aria-hidden="true" className="absolute left-[70%] top-[30%] hidden h-[clamp(40px,4vw,60px)] w-[50%] lg:block" style={{ transform: `translate(-50%, -50%) rotate(${-ANGLE}deg)` }}>
            <span data-short className="block h-full w-full origin-left rounded-full bg-cyan" />
          </span>

          {/* The answers, in the spaces the X leaves */}
          <Answer k="why" as="h2" id="statement-title" q={c.whyQ} a={c.whyA} body={c.why} center className="lg:absolute lg:left-1/2 lg:top-[3%] lg:w-[40%] lg:-translate-x-1/2" />
          <Answer k="who" q={c.whoQ} a={c.whoA} body={c.who} className="lg:absolute lg:right-0 lg:top-[37%] lg:w-[25%]" />
          <Answer k="vision" q={c.visionQ} a={c.visionA} body={c.vision} className="lg:absolute lg:left-0 lg:top-[46%] lg:w-[27%]" />

          {/* The signature, at the foot of the X */}
          <div data-sign className="flex flex-wrap items-center gap-6 lg:absolute lg:bottom-[2%] lg:left-[46%] lg:-translate-x-1/2 lg:flex-nowrap">
            <Logo variant="lockup" festive={festive} title="XyberClan" className="h-auto w-[clamp(170px,15vw,220px)] overflow-visible" style={{ '--mark-ink': 'var(--ink)', '--mark-ring': 'var(--paper-2)' }} />
            <Button to="/portfolio"><T k="hero.statementLink" /></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
