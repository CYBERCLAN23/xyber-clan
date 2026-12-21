import { useRef, useState } from 'react';
import Button from '../../components/ui/Button';
import { useScrollTo } from '../../lib/SmoothScroll';
import { useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion, finePointer } from '../../lib/motion';
import { Headline, Eyebrow, useBrandMotion } from '../../brand/kit';
import { partners } from '../home/trustData';
import { Stamp } from '../home/Trust';

const PHOTOS = {
  hult: '/images/journey/hult-prize.jpg',
  gehmit: '/images/speakers/logo-gehmit.jpg',
  divlabs: '/images/events/webinair.jpeg',
  cloud: '/images/events/2026/cloud-to-cloud/room.webp',
};

const COPY = {
  en: { eyebrow: 'Guest book', title: 'Everyone who signed our story.', lead: 'Every organisation we have worked with, and what we did together. Hover a name to see the moment.', read: 'Read the story', visit: 'Visit', count: (n) => `${n} partners and counting` },
  fr: { eyebrow: 'Livre d’or', title: 'Tous ceux qui ont signé notre histoire.', lead: 'Chaque organisation avec qui nous avons travaillé, et ce que nous avons fait ensemble. Survolez un nom pour voir le moment.', read: 'Lire l’histoire', visit: 'Visiter', count: (n) => `${n} partenaires, et ce n’est qu’un début` },
};

/**
 * The guest book: every partner signs one line, with their stamp, what we did together and the year.
 * On a fine pointer a photo of the moment follows the cursor like a held polaroid.
 */
export function PartnerLedger() {
  const { lang } = useT();
  const c = COPY[lang] || COPY.en;
  const root = useRef(null);
  const peek = useRef(null);
  const [photo, setPhoto] = useState(null);
  const scrollTo = useScrollTo();
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (reducedMotion()) return undefined;
    gsap.from(root.current.querySelectorAll('[data-line]'), {
      x: -40, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.4)', stagger: 0.05,
      scrollTrigger: { trigger: root.current.querySelector('[data-book]'), start: 'top 80%', once: true },
    });
    gsap.from(root.current.querySelectorAll('[data-sign]'), {
      scale: 0, rotate: -30, duration: 0.6, ease: 'back.out(2)', stagger: 0.05, delay: 0.2,
      scrollTrigger: { trigger: root.current.querySelector('[data-book]'), start: 'top 80%', once: true },
    });
    if (!finePointer()) return undefined;
    const x = gsap.quickTo(peek.current, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(peek.current, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => { const r = root.current.getBoundingClientRect(); x(e.clientX - r.left + 28); y(e.clientY - r.top - 120); };
    root.current.addEventListener('pointermove', move);
    return () => root.current?.removeEventListener('pointermove', move);
  }, { scope: root });

  return (
    <section ref={root} aria-labelledby="ledger-title" className="relative py-[clamp(72px,9vw,140px)]">
      <div className="shell grid gap-y-10 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
            <Eyebrow className="mb-5">{c.eyebrow}</Eyebrow>
            <Headline id="ledger-title" text={c.title} className="t-headline max-w-[12ch]" />
            <p data-rise className="t-lead mt-6 max-w-[34ch] text-ink">{c.lead}</p>
            <p className="mt-8 inline-flex rounded-full bg-paper-2 px-5 py-2.5 text-[0.95rem] font-bold text-ink">{c.count(partners.length)}</p>
          </div>
        </div>

        <ol data-book className="flex flex-col gap-3 lg:col-span-8">
          {partners.map((p) => {
            const pic = PHOTOS[p.story];
            const go = p.story ? (e) => { e.preventDefault(); scrollTo(`#${p.story}`); } : undefined;
            const href = p.story ? `#${p.story}` : p.url;
            const Tag = href ? 'a' : 'div';
            return (
              <li key={p.name} data-line>
                <Tag
                  {...(href ? { href, onClick: go } : {})}
                  {...(!p.story && p.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  onPointerEnter={() => setPhoto(pic || null)}
                  onPointerLeave={() => setPhoto(null)}
                  className="group flex items-center gap-5 rounded-[var(--r-card)] bg-paper-2 p-4 pr-6 transition-[background-color,transform] duration-500 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-paper-3 md:gap-7"
                >
                  <span data-sign className="shrink-0 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-6"><Stamp logo={p.logo} mark={p.mark} tone={p.tone} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[clamp(1.3rem,2vw,1.9rem)] font-extrabold leading-tight tracking-[-0.04em] text-head">{p.name}</span>
                    <span className="mt-1 block text-[0.98rem] leading-snug text-ink">{p.role?.[lang] || p.role?.en}</span>
                  </span>
                  <span className="hidden shrink-0 flex-col items-end gap-2 sm:flex">
                    <span className="tabular text-[1.1rem] font-extrabold text-ink-2">{p.year}</span>
                    {href && <span className="text-[0.85rem] font-bold text-head opacity-0 transition-opacity duration-300 group-hover:opacity-100">{p.story ? c.read : `${c.visit} ↗`}</span>}
                  </span>
                </Tag>
              </li>
            );
          })}
        </ol>
      </div>

      {/* The held polaroid */}
      <span
        ref={peek}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 z-20 hidden w-[240px] rotate-[-5deg] rounded-[10px] bg-white p-2.5 pb-8 shadow-[0_24px_50px_-20px_rgba(18,48,79,0.55)] transition-[opacity,scale] duration-300 lg:block ${photo ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
      >
        {photo && <img src={photo} alt="" className="aspect-[4/3] w-full rounded-[4px] object-cover" />}
      </span>
    </section>
  );
}

const CLOUD = {
  en: {
    eyebrow: 'September 2026', title: 'Cloud to Cloud Security.',
    lead: 'Our biggest event yet, built with three partners at once: the AWS community of the University of Yaoundé 1 and ENSPY organised it with us, GEHMIT sponsored it, and Polytechnique Yaoundé opened its doors for a full day in person.',
    with: 'Organised together', by: 'Sponsored by', where: 'In person at Polytechnique Yaoundé', more: 'See all our events',
  },
  fr: {
    eyebrow: 'Septembre 2026', title: 'Cloud to Cloud Security.',
    lead: 'Notre plus grand événement à ce jour, construit avec trois partenaires à la fois : la communauté AWS de l’Université de Yaoundé 1 et l’ENSPY l’ont organisé avec nous, GEHMIT l’a sponsorisé, et Polytechnique Yaoundé nous a ouvert ses portes en présentiel.',
    with: 'Organisé ensemble', by: 'Sponsorisé par', where: 'En présentiel à Polytechnique Yaoundé', more: 'Voir tous nos événements',
  },
};

/** The newest partnership, told as one poster: the three organisers' stamps joined, the sponsor's ribbon. */
export function CloudChapter() {
  const { lang } = useT();
  const c = CLOUD[lang] || CLOUD.en;
  const root = useRef(null);
  const byName = (n) => partners.find((p) => p.name === n);
  const team = [{ name: 'XyberClan', logo: '/images/hero/mascot-640.webp' }, byName('AWS · UY1'), byName('ENSPY')];
  const sponsor = byName('GEHMIT');
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (reducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
    tl.from(root.current.querySelectorAll('[data-org]'), { y: 60, rotate: (i) => (i - 1) * 20, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.15 })
      .from(root.current.querySelectorAll('[data-plus]'), { scale: 0, duration: 0.4, ease: 'back.out(3)', stagger: 0.1 }, '-=0.3')
      .from(root.current.querySelector('[data-ribbon]'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.7, ease: 'power3.out' }, '-=0.1');
  }, { scope: root });

  return (
    <section id="cloud" ref={root} aria-labelledby="cloud-title" className="panel-wrap scroll-mt-[var(--nav-h)] py-[clamp(24px,3vw,48px)]">
      <div className="panel relative overflow-hidden bg-navy px-[var(--margin)] py-[clamp(64px,8vw,130px)] text-white">
        <div className="mx-auto grid max-w-[1700px] gap-y-14 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
          <div className="lg:col-span-6">
            <Eyebrow onDark className="mb-5">{c.eyebrow}</Eyebrow>
            <Headline id="cloud-title" text={c.title} onDark className="t-display max-w-[11ch]" />
            <p data-rise className="t-lead mt-7 max-w-[44ch] text-white/85">{c.lead}</p>
            <div data-rise className="mt-9"><Button to="/events" variant="light">{c.more}</Button></div>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[0.9rem] font-semibold text-cyan">{c.with}</p>
            <div className="mt-5 flex items-center gap-[clamp(10px,1.6vw,22px)]">
              {team.map((p, i) => (
                <span key={p.name} className="contents">
                  {i > 0 && <span data-plus aria-hidden="true" className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-extrabold text-cyan">+</span>}
                  <span data-org className="flex flex-1 flex-col items-center gap-3 rounded-[22px] bg-white/8 p-[clamp(14px,1.6vw,22px)] text-center">
                    <span className="scale-[1.15]"><Stamp logo={p.logo} mark={p.mark} tone={p.tone} /></span>
                    <span className="text-[clamp(0.95rem,1.2vw,1.1rem)] font-extrabold leading-tight tracking-[-0.02em]">{p.name}</span>
                  </span>
                </span>
              ))}
            </div>
            <div data-ribbon className="mt-6 flex items-center justify-between gap-4 rounded-full bg-cyan py-2.5 pl-2.5 pr-6 text-[#0b1824]">
              <span className="flex items-center gap-3">
                <img src={sponsor.logo} alt="" className="h-11 w-11 rounded-full bg-white object-contain p-1" />
                <span className="text-[0.95rem] font-bold">{c.by} <span className="font-extrabold">GEHMIT</span></span>
              </span>
              <span className="hidden text-[0.85rem] font-semibold sm:block">{c.where}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
