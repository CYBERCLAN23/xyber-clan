import { useRef } from 'react';
import Button from '../../components/ui/Button';
import { T, Img, useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { Headline, useBrandMotion } from '../../brand/kit';
import { Stamp } from '../home/Trust';
import { HULT_STATS, HULT_LABELS, LINKS, IMAGES } from './data';
import { Heading, Rich } from './bits';

const WORDS = {
  en: { title: 'Thank-you letters, written in full.', to: 'To', from: '— The XyberClan team' },
  fr: { title: 'Nos lettres de remerciement, en entier.', to: 'À', from: '— L’équipe XyberClan' },
};

/** A round postmark: the partner's year in the middle, the clan's name around it. */
function Postmark({ id, year }) {
  return (
    <svg viewBox="0 0 90 90" aria-hidden="true" className="w-[76px] shrink-0 text-head/70">
      <defs><path id={id} d="M45 45 m-31 0 a31 31 0 1 1 62 0 a31 31 0 1 1 -62 0" /></defs>
      <circle cx="45" cy="45" r="41" fill="none" stroke="currentColor" strokeWidth="2" />
      <text fontSize="9" fontWeight="800" letterSpacing="1.4" fill="currentColor"><textPath href={`#${id}`}>XYBERCLAN · CAMEROON ·</textPath></text>
      <text x="45" y="50" textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor">{year}</text>
    </svg>
  );
}

/**
 * One partnership as a big postcard: the picture on the front half, the letter on the back
 * half with the partner's stamp, the postmark, the address and our signature.
 */
function Letter({ id, tilt, front, stamp, year, title, address, children, cta }) {
  const { lang } = useT();
  const w = WORDS[lang] || WORDS.en;
  return (
    <article
      id={id}
      data-letter
      aria-labelledby={`${id}-title`}
      style={{ '--tilt': `${tilt}deg` }}
      className="scroll-mt-[calc(var(--nav-h)+24px)] lg:[rotate:var(--tilt)]"
    >
      <div className="grid overflow-hidden rounded-[clamp(22px,2.4vw,34px)] bg-paper-2 p-[clamp(10px,1.2vw,16px)] shadow-[0_40px_80px_-50px_rgba(18,48,79,0.6)] lg:grid-cols-2">
        <div className="relative min-h-[280px] overflow-hidden rounded-[clamp(16px,1.8vw,24px)] bg-paper-3 sm:min-h-[380px]">{front}</div>

        <div className="flex flex-col px-[clamp(12px,3vw,48px)] pb-[clamp(18px,2.6vw,40px)] pt-[clamp(24px,3vw,44px)]">
          <div className="flex items-start justify-between gap-4">
            <Postmark id={`${id}-pm`} year={year} />
            <span className="rotate-[4deg]"><Stamp logo={stamp} /></span>
          </div>
          <div className="mt-6">{title}</div>
          <div className="mt-6 flex flex-col gap-4">{children}</div>

          <div className="mt-auto pt-10">
            <div className="flex flex-wrap items-end justify-between gap-6 border-t-2 border-dashed border-ink/15 pt-6">
              <div className="min-w-0">
                <p className="text-[0.85rem] font-semibold text-ink-2">{w.to}</p>
                <p className="mt-1 text-[1.15rem] font-extrabold leading-tight tracking-[-0.03em] text-ink">{address[0]}</p>
                {address[1] && <p className="text-[0.95rem] text-ink-2">{address[1]}</p>}
                <p className="mt-4 text-[1rem] font-bold italic text-head">{w.from}</p>
              </div>
              {cta}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Hult({ c }) {
  const { t, lang } = useT();
  const narrative = t.partnersPage.hultStory.narrative || [];
  const labels = HULT_LABELS[lang] || HULT_LABELS.en;
  return (
    <Letter
      id="hult"
      tilt={-0.6}
      year="2026"
      stamp="/images/partners/hult-prize.webp"
      address={[c.hultName, c.hultPlace]}
      front={(
        <>
          <div data-reveal className="absolute inset-0">
            <Img k="partnersPage.images.hultGroup" src={IMAGES.hultGroup} alt={c.hultGroupAlt} className="h-full w-full object-cover object-[50%_40%]" />
          </div>
          <figure data-pop className="absolute bottom-[6%] left-[5%] w-[30%] rotate-[-5deg] sm:w-[42%] rounded-[8px] bg-white p-2 pb-7 shadow-[0_24px_40px_-20px_rgba(18,48,79,0.6)]">
            <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[3deg] bg-cyan/60" />
            <Img k="partnersPage.images.hultTeam" src={IMAGES.hultTeam} alt={c.hultTeamAlt} className="aspect-[4/5] w-full rounded-[4px] object-cover object-top" />
          </figure>
        </>
      )}
      title={(
        <>
          <Heading id="hult-title" k="partnersPage.hultStory.title" fb="The Hult Prize Collaboration" className="t-headline max-w-[16ch] text-head" />
          <T k="partnersPage.hultStory.description" fb={c.hultDescription} as="p" className="t-lead mt-5 max-w-[44ch] text-ink" />
        </>
      )}
    >
      {narrative.map((p, i) => (
        <T key={i} k={`partnersPage.hultStory.narrative${i}`} fb={p} as="p" multiline className="t-body max-w-[60ch] text-ink-2" />
      ))}
      <div className="pt-2">
        <T k="partnersPage.hultStatsLabel" fb={c.hultStatsLabel} as="p" className="text-[0.9rem] font-semibold text-ink-2" />
        <dl className="mt-4 flex flex-wrap gap-2 sm:gap-3">
          {HULT_STATS.map((s, i) => (
            <div key={s.value} className="flex flex-col-reverse items-center gap-2 text-center">
              <dt className="max-w-[12ch] text-[0.82rem] font-semibold leading-tight text-ink-2">{labels[i]}</dt>
              <dd className="grid h-[76px] w-[76px] place-items-center sm:h-[88px] sm:w-[88px] rounded-full border-2 border-dashed border-head/50 text-[1.25rem] font-extrabold tracking-[-0.04em] text-head tabular">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Letter>
  );
}

function Gehmit({ c }) {
  return (
    <Letter
      id="gehmit"
      tilt={0.7}
      year="2026"
      stamp={IMAGES.gehmitLogo}
      address={['GEHMIT', c.gehmitRole]}
      front={(
        <div className="absolute inset-0 grid place-items-center">
          <span data-pop className="relative block aspect-[5/6] w-[min(56%,300px)] rotate-[-6deg] bg-white p-[5%] shadow-[0_30px_60px_-30px_rgba(18,48,79,0.5)] [mask:radial-gradient(circle_at_center,#000_62%,transparent_64%)_-7px_-7px/14px_14px,linear-gradient(#000,#000)_7px_7px/calc(100%-14px)_calc(100%-14px)_no-repeat] [mask-composite:add]">
            <span className="flex h-full w-full flex-col items-center justify-center gap-4 bg-paper-3 p-[8%]">
              <Img k="partnersPage.images.gehmitLogo" src={IMAGES.gehmitLogo} alt={c.gehmitLogoAlt} className="w-full object-contain mix-blend-multiply" />
              <span className="text-[0.8rem] font-extrabold tracking-[0.08em] text-ink-2">XYBERCLAN · 2026</span>
            </span>
          </span>
        </div>
      )}
      title={(
        <>
          <Headline id="gehmit-title" text="Gehmit" className="t-headline text-head" />
          <T k="partnersPage.gehmit.tagline" fb={c.gehmitTagline} as="p" className="t-lead mt-5 max-w-[44ch] text-ink" />
        </>
      )}
      cta={<Button href={LINKS.gehmit} size="lg"><T k="partnersPage.gehmit.visit" fb={c.gehmitVisit} /></Button>}
    >
      <Rich k="partnersPage.gehmit.p1" fb={c.gehmitP1} bold={c.gehmitBold} className="t-body max-w-[60ch] text-ink-2" />
      <Rich k="partnersPage.gehmit.p2" fb={c.gehmitP2} className="t-body max-w-[60ch] text-ink-2" />
    </Letter>
  );
}

function DivLabs({ c }) {
  return (
    <Letter
      id="divlabs"
      tilt={-0.5}
      year="2026"
      stamp={IMAGES.divlabsLogo}
      address={['DivLabs', c.divlabsRole]}
      front={(
        <>
          <div data-reveal className="absolute inset-0">
            <Img k="partnersPage.images.divlabsWebinar" src={IMAGES.divlabsWebinar} alt={c.divlabsWebinarAlt} className="h-full w-full object-cover" />
          </div>
          <span data-pop className="absolute bottom-[6%] right-[6%] grid aspect-square w-[clamp(88px,11vw,150px)] place-items-center overflow-hidden rounded-full bg-white ring-[clamp(6px,0.7vw,10px)] ring-paper-2">
            <Img k="partnersPage.images.divlabsLogo" src={IMAGES.divlabsLogo} alt={c.divlabsLogoAlt} className="h-[82%] w-[82%] object-contain mix-blend-multiply" />
          </span>
        </>
      )}
      title={(
        <>
          <Headline id="divlabs-title" text="DivLabs" className="t-headline text-head" />
          <T k="partnersPage.divlabs.tagline" fb={c.divlabsTagline} as="p" className="t-lead mt-5 max-w-[44ch] text-ink" />
        </>
      )}
      cta={<Button href={LINKS.divlabs} size="lg"><T k="partnersPage.divlabs.visit" fb={c.divlabsVisit} /></Button>}
    >
      <Rich k="partnersPage.divlabs.p1" fb={c.divlabsP1} bold={c.divlabsBold} className="t-body max-w-[60ch] text-ink-2" />
      <Rich k="partnersPage.divlabs.p2" fb={c.divlabsP2} className="t-body max-w-[60ch] text-ink-2" />
    </Letter>
  );
}

/**
 * The three partnerships we can tell at length, each a thank-you postcard written in full.
 * The cards come out of their envelope one after the other as they arrive.
 */
export default function PartnerStories({ c }) {
  const root = useRef(null);
  const { lang, isEditing } = useT();
  const w = WORDS[lang] || WORDS.en;
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    root.current.querySelectorAll('[data-letter]').forEach((card, i) => {
      gsap.from(card, {
        y: 120, rotate: i % 2 ? 5 : -5, autoAlpha: 0, duration: 1.3, ease: 'back.out(1.2)',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      });
    });
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section ref={root} aria-labelledby="stories-title" className="shell py-[clamp(72px,9vw,150px)]">
      <div className="grid gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <T k="partnersPage.storyLabel" fb={c.storyLabel} as="p" className="t-small text-ink-2 lg:col-span-3 lg:pt-3" />
        <Headline id="stories-title" text={w.title} className="t-headline max-w-[16ch] lg:col-span-9" />
      </div>
      <div className="mt-[clamp(48px,6vw,96px)] flex flex-col gap-[clamp(40px,5vw,80px)]">
        <Hult c={c} />
        <Gehmit c={c} />
        <DivLabs c={c} />
      </div>
    </section>
  );
}
