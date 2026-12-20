import { useRef } from 'react';
import Link from '../../components/ui/Link';
import { Arrow } from '../../components/ui/Button';
import { Reveal } from '../../components/ui/Reveal';
import { T, useT } from '../../lib/content';
import { G } from '../../brand/geometry';
import { gsap, useGSAP, EASE, reducedMotion } from '../../lib/motion';
import { applyHref } from './data';
import { Heading, FigureGlyph } from './bits';

/** The X of the mark: two strokes from opposite sides that meet. */
function XGlyph({ className = '', spark = true, ...rest }) {
  return (
    <svg viewBox="940 560 390 390" className={className} aria-hidden="true" {...rest}>
      {spark && (
      <defs>
        <linearGradient id="xc-join-spark" x1={G.spark.width} y1={G.spark.height / 2} x2="0" y2={G.spark.height / 2} gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      )}
      <g data-x="long"><rect {...G.xLong} fill="currentColor" /></g>
      <g data-x="short"><rect {...G.xShort} fill="currentColor" /></g>
      {spark && <g data-x="spark"><rect {...G.spark} fill="url(#xc-join-spark)" /></g>}
    </svg>
  );
}

/** One way to work with XyberClan, as an envelope: on hover the flap opens and the letter rises out. */
function Choice({ type, glyph, title, line, action, tone }) {
  const { lang } = useT();
  const dear = lang === 'fr'
    ? (type === 'sponsor' ? 'Cher futur sponsor,' : 'Cher futur partenaire,')
    : (type === 'sponsor' ? 'Dear future sponsor,' : 'Dear future partner,');
  return (
    <Link
      to={applyHref(type)}
      className="group relative isolate block pt-[clamp(60px,6vw,90px)] [perspective:900px] active:scale-[0.99]"
    >
      {/* The letter, tucked inside, rises when the flap opens */}
      <span className="absolute inset-x-[7%] top-[clamp(40px,4vw,64px)] z-0 flex h-[70%] flex-col gap-3 rounded-[16px] bg-paper-2 p-[clamp(18px,2vw,28px)] text-ink shadow-[0_10px_30px_-18px_rgba(18,48,79,0.5)] transition-transform duration-700 ease-[var(--ease-spring)] group-hover:-translate-y-[clamp(40px,4vw,64px)] group-focus-visible:-translate-y-[clamp(40px,4vw,64px)]">
        <span className="text-[0.85rem] font-bold text-ink-2">{dear}</span>
        <span className="t-small max-w-[34ch] text-ink">{line}</span>
      </span>
      {/* The body of the envelope */}
      <span className={`relative z-10 flex min-h-[clamp(250px,22vw,320px)] flex-col justify-end gap-6 overflow-hidden rounded-[22px] p-[clamp(24px,2.6vw,40px)] text-white ${tone}`}>
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[55%] bg-white/6 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        <span className="absolute right-[clamp(20px,2.4vw,36px)] top-[clamp(20px,2.4vw,36px)] block h-[clamp(48px,4vw,64px)] w-[clamp(48px,4vw,64px)] transition-transform duration-700 ease-[var(--ease-spring)] group-hover:rotate-[-10deg]">{glyph}</span>
        <span className="t-headline relative max-w-[14ch]">{title}</span>
        <span className="relative inline-flex h-12 w-fit items-center gap-2.5 rounded-full bg-white px-6 text-[0.98rem] font-bold text-[#12304f] transition-colors duration-500 group-hover:bg-cyan">
          {action}
          <Arrow />
        </span>
      </span>
      {/* The flap, hinged on the top edge */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-[clamp(60px,6vw,90px)] z-20 h-[clamp(90px,8vw,120px)] origin-top rounded-t-[22px] [clip-path:polygon(0_0,100%_0,50%_100%)] transition-transform duration-700 ease-[var(--ease-spring)] group-hover:[transform:rotateX(180deg)] group-focus-visible:[transform:rotateX(180deg)] ${tone} brightness-110`} />
    </Link>
  );
}

export default function JoinChapter({ c }) {
  const root = useRef(null);
  const { isEditing } = useT();

  // Signature: the two strokes of the X travel in from opposite corners and
  // lock together as the chapter arrives — two sides becoming one mark.
  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const mark = root.current.querySelector('[data-mark]');
    const part = (p) => mark.querySelector(`[data-x="${p}"]`);
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 35%', scrub: 0.6, invalidateOnRefresh: true } })
      .fromTo(part('long'), { x: -520, y: -420, rotate: -28, autoAlpha: 0.2, transformOrigin: '50% 50%' }, { x: 0, y: 0, rotate: 0, autoAlpha: 1, ease: EASE.out }, 0)
      .fromTo(part('short'), { x: 460, y: 380, rotate: 34, autoAlpha: 0.2, transformOrigin: '50% 50%' }, { x: 0, y: 0, rotate: 0, autoAlpha: 1, ease: EASE.out }, 0)
      .fromTo(part('spark'), { x: -260, y: 260, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, ease: EASE.out }, 0.45);
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section id="join" ref={root} aria-labelledby="join-title" className="overflow-hidden">
      <div className="shell grid gap-y-12 py-[var(--section)] lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <div className="flex flex-col justify-end lg:col-span-7">
          <T k="partnersPage.ctaBadge" fb={c.ctaBadge} as="p" className="t-small mb-5 font-semibold text-ink" />
          <Heading id="join-title" k="partnersPage.ctaHeading" fb={c.ctaHeading} className="t-display max-w-[12ch] text-head" />
          <Reveal delay={0.2}>
            <T k="partnersPage.ctaSubtitle" fb={c.ctaSubtitle} as="p" className="t-lead mt-8 max-w-[44ch] text-ink" />
          </Reveal>
        </div>
        <div className="order-first w-[clamp(140px,38vw,200px)] self-center overflow-hidden lg:order-none lg:col-span-4 lg:col-start-9 lg:w-full">
          <XGlyph data-mark className="w-full text-head" />
        </div>

        <Reveal className="grid gap-[var(--gap)] md:grid-cols-2 lg:col-span-12 lg:mt-[clamp(24px,3vw,56px)]">
          <Choice
            type="partner"
            tone="bg-navy"
            glyph={<XGlyph spark={false} className="h-full w-full text-white" />}
            title={<T k="partnersPage.ctaPartner" />}
            line={<T k="partnersPage.partnerSubtitle" />}
            action={<T k="partnersPage.ctaPartnerButton" fb={c.ctaPartnerButton} />}
          />
          <Choice
            type="sponsor"
            tone="bg-[#1f7db3]"
            glyph={<FigureGlyph ring="#1f7db3" className="h-full w-full" />}
            title={<T k="partnersPage.ctaSponsor" />}
            line={<T k="partnersPage.sponsorSubtitle" />}
            action={<T k="partnersPage.ctaSponsorButton" fb={c.ctaSponsorButton} />}
          />
        </Reveal>
      </div>
    </section>
  );
}
