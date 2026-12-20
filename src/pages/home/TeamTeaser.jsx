import { useRef } from 'react';
import { Img, T, useT } from '../../lib/content';
import Link from '../../components/ui/Link';
import Logo from '../../brand/Logo';
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../../lib/motion';
import { Eyebrow, Headline, RoundArrow, useBrandMotion } from '../../brand/kit';
import { isHolidaySeason } from '../../utils/festive';
import { teamMembers, roleOf, FACES } from './teamTeaserData';

const COPY = {
  en: { eyebrow: 'Our team', all: 'Meet the whole team', clan: 'Clan member', access: 'All access' },
  fr: { eyebrow: 'Notre équipe', all: 'Toute l’équipe', clan: 'Membre du clan', access: 'Accès total' },
};

/* Each lanyard has its own length and each badge its own resting tilt, like a real rail. */
const DROP = [64, 104, 78, 118, 70, 96, 86, 112, 74, 100];
const TILT = [-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5, -1, 2];

/** A decorative barcode, different for every badge. */
function Barcode({ seed }) {
  const bars = Array.from({ length: 22 }, (_, i) => 1 + ((seed * 7 + i * 13) % 4));
  let x = 0;
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" className="h-6 w-full text-ink">
      {bars.map((w, i) => {
        const r = <rect key={i} x={x} y="0" width={w * 0.9} height="24" fill="currentColor" />;
        x += w * 0.9 + 1.6;
        return r;
      })}
    </svg>
  );
}

/** The strap and the clip a badge hangs from. */
function Lanyard({ drop }) {
  return (
    <span aria-hidden="true" className="flex flex-col items-center">
      <span className="block w-[10px] rounded-b-sm bg-head" style={{ height: drop }} />
      <span className="-mt-1 block h-5 w-9 rounded-md bg-ink-3 ring-4 ring-inset ring-ink-2/40" />
    </span>
  );
}

/** One member as an access badge. */
function Badge({ m, i, copy, festive }) {
  const { lang } = useT();
  const face = FACES[m.key];
  return (
    <li className="shrink-0" style={{ transform: `rotate(${TILT[i % TILT.length]}deg)`, transformOrigin: '50% 0' }}>
      <div data-swing className="flex origin-top flex-col items-center">
        <Lanyard drop={DROP[i % DROP.length]} />
        <Link to="/team" className="group -mt-2 block w-[clamp(210px,15.5vw,250px)] outline-offset-8 transition-transform duration-500 ease-[var(--ease-spring)] hover:translate-y-2 hover:rotate-0">
          <span className="block overflow-hidden rounded-[22px] bg-paper-2 shadow-[0_24px_40px_-24px_rgba(18,48,79,0.5)]">
            <span className="flex h-12 items-center justify-between bg-head px-4">
              <Logo variant="lockup" festive={festive} decorative className="h-6 w-auto overflow-visible" style={{ '--mark-ink': '#ffffff', '--mark-ring': 'var(--head)' }} />
              <span aria-hidden="true" className="block h-2.5 w-8 rounded-full bg-white/35" />
            </span>
            <span className="block p-3 pb-0">
              <span className="relative block aspect-square overflow-hidden rounded-[14px] bg-paper">
                <Img
                  ck={`en.team.${m.key}.image`}
                  src={m.image}
                  alt={m.name}
                  className="absolute inset-0 h-full w-full"
                  imageClassName="h-full w-full object-cover grayscale transition-[filter,transform] duration-700 ease-[var(--ease-out)] group-hover:scale-[1.05] group-hover:grayscale-0 group-focus-visible:grayscale-0"
                  style={face ? { objectPosition: `${Math.round(face[0] * 100)}% ${Math.round(face[1] * 100)}%` } : undefined}
                />
              </span>
            </span>
            <span className="block px-4 pb-4 pt-3">
              <span className="block text-[0.72rem] font-bold text-head">{copy.clan}</span>
              <span className="mt-0.5 block truncate text-[1.05rem] font-extrabold leading-tight tracking-[-0.02em] text-ink">{m.name}</span>
              <span className="mt-1 block h-[2.5em] text-[0.82rem] leading-[1.25] text-ink-2 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">{roleOf(m.key, lang)}</span>
              <span className="mt-3 flex items-center gap-3">
                <span className="min-w-0 flex-1"><Barcode seed={i + 3} /></span>
                <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-[0.7rem] font-bold text-ink">{copy.access}</span>
              </span>
            </span>
          </span>
        </Link>
      </div>
    </li>
  );
}

/**
 * Team teaser: the clan as access badges hanging from one rail. They drop in on their
 * lanyards, the rail slides across as you scroll, and every badge swings with the speed of
 * the scroll before settling back. Point at one and it hangs straight, in colour.
 */
export default function TeamTeaser() {
  const root = useRef(null);
  const rail = useRef(null);
  const { isEditing, tr, lang } = useT();
  const copy = COPY[lang] || COPY.en;
  const festive = isHolidaySeason();
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const box = rail.current;
    const track = box.querySelector('[data-track]');
    const swings = [...box.querySelectorAll('[data-swing]')];

    // They drop in on their lanyards and swing to rest.
    gsap.from(swings, {
      yPercent: -40,
      rotate: 14,
      autoAlpha: 0,
      duration: 1.8,
      ease: 'elastic.out(1, 0.35)',
      stagger: 0.07,
      scrollTrigger: { trigger: box, start: 'top 80%', once: true },
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      // The rail slides across while the section passes.
      const dist = () => Math.max(0, track.scrollWidth - box.clientWidth);
      gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: { trigger: box, start: 'top 85%', end: 'bottom 10%', scrub: 0.8, invalidateOnRefresh: true },
      });
    });

    // Every badge swings with the speed of the scroll, then settles.
    const turn = swings.map((s) => gsap.quickTo(s, 'rotate', { duration: 1.4, ease: 'elastic.out(1, 0.3)' }));
    let rest;
    const st = ScrollTrigger.create({
      trigger: box,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const a = gsap.utils.clamp(-9, 9, -self.getVelocity() / 260);
        turn.forEach((fn, k) => fn(a * (0.8 + (k % 3) * 0.15)));
        rest?.kill();
        rest = gsap.delayedCall(0.12, () => turn.forEach((fn) => fn(0)));
      },
    });
    return () => { st.kill(); rest?.kill(); mm.revert(); };
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section ref={root} id="team" aria-labelledby="team-title" className="overflow-hidden py-[clamp(80px,10vw,160px)]">
      <div className="shell grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-[var(--gap)]">
        <T k="team_minimal.badge" as="p" className="sr-only" />
        <div className="lg:col-span-7">
          <Eyebrow className="mb-5">{copy.eyebrow}</Eyebrow>
          <Headline
            id="team-title"
            text={tr('team_minimal.title')}
            className="t-display max-w-[11ch]"
            editable={<T id="team-title" k="team_minimal.title" as="h2" className="t-display max-w-[13ch]" />}
          />
        </div>
        <T data-rise k="team_minimal.subtitle" as="p" className="t-lead max-w-[34ch] text-ink lg:col-span-4 lg:col-start-9 lg:pb-4" />
      </div>

      <div ref={rail} className="relative mt-[clamp(48px,6vw,90px)] max-md:overflow-x-auto max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden">
        <div data-track className="relative w-max px-[var(--margin)] pb-10">
          {/* The rail */}
          <span aria-hidden="true" className="absolute inset-x-0 top-0 block h-3 rounded-full bg-ink" />
          <ul className="flex items-start gap-[clamp(18px,2vw,36px)] pt-1">
            {teamMembers.map((m, i) => <Badge key={m.key} m={m} i={i} copy={copy} festive={festive} />)}
            <li className="shrink-0" style={{ transform: 'rotate(2deg)', transformOrigin: '50% 0' }}>
              <div data-swing className="flex origin-top flex-col items-center">
                <Lanyard drop={DROP[teamMembers.length % DROP.length]} />
                <Link to="/team" className="group -mt-2 grid aspect-[3/4.4] w-[clamp(210px,15.5vw,250px)] place-items-center rounded-[22px] bg-head p-6 text-center text-white shadow-[0_24px_40px_-24px_rgba(18,48,79,0.5)] transition-transform duration-500 ease-[var(--ease-spring)] hover:translate-y-2 dark:text-[#0b1824]">
                  <span className="flex flex-col items-center gap-5">
                    <RoundArrow tone="white" className="w-16" />
                    <span className="text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{copy.all}</span>
                  </span>
                </Link>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
