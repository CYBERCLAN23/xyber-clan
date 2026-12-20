import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { PageHero, wordCount, useBrandMotion } from '../../brand/kit';
import { SpeakerSpotlight } from '../../brand/heroStages';
import Page from '../../components/site/Page';
import Button from '../../components/ui/Button';
import { Reveal, Words } from '../../components/ui/Reveal';
import { T, Img, useT } from '../../lib/content';
import { gsap, ScrollTrigger, useGSAP, EASE, reducedMotion } from '../../lib/motion';
import { speakers, withFixes, TEXT_LOGOS, FRAMING, WEBINAR_IMAGE } from './data';
import copy from './copy';
import PersonDrawer from '../team/components/PersonDrawer';
import { Field, Heading, Portrait, ProfileLink, RoundIcon, ICON, useValue } from '../team/components/people';
import { isLink } from '../team/data';

/** Speakers with corrected assets and fallbacks in the visitor's language. */
function useSpeakers() {
  const { t, lang } = useT();
  return useMemo(() => {
    const ts = t.speakersPage?.speakers || {};
    const bios = (copy[lang] || copy.en).bios || {};
    return speakers.map(withFixes).map((s) => ({
      ...s,
      frame: FRAMING[s.id] || { focus: [0.5, 0.4], zoom: 1 },
      fb: {
        name: ts[s.id]?.name ?? s.name,
        role: ts[s.id]?.role ?? s.role,
        description: bios[s.id] ?? ts[s.id]?.description ?? s.description,
      },
    }));
  }, [t, lang]);
}

function TitleLine({ k, className }) {
  const { tr, isEditing } = useT();
  if (isEditing) return <T k={k} className={className} />;
  return <span className={className}><Words text={tr(k)} /></span>;
}

function Intro() {
  const root = useRef(null);
  const { isEditing, tr, lang } = useT();
  const people = useSpeakers().map((s) => ({ name: s.fb.name, role: s.fb.role, image: s.image }));
  return (
    <div ref={root}>
      <PageHero
        eyebrow={lang === 'fr' ? 'Intervenants' : 'Speakers'}
        title={`${tr('speakersPage.title')} ${tr('speakersPage.titleBold')}`}
        accent={wordCount(tr('speakersPage.titleBold'))}
        word={lang === 'fr' ? 'voix' : 'voices'}
        tags={lang === 'fr' ? ['#speakers', '#scène'] : ['#speakers', '#onstage']}
        lead={<T k="speakersPage.subtitle" as="p" />}
        stage={<SpeakerSpotlight people={people} lang={lang} />}
        editable={(
          <h1 className="t-display">
            <TitleLine k="speakersPage.title" className="block" />
            <TitleLine k="speakersPage.titleBold" className="block" />
          </h1>
        )}
      />
    </div>
  );
}

const POSTER_TONES = [
  { ground: 'bg-cyan', ink: 'text-[#0b1824]', tint: 'bg-[#1f7db3]' },
  { ground: 'bg-navy', ink: 'text-white', tint: 'bg-[#3fd0dc]' },
  { ground: 'bg-[#1f7db3]', ink: 'text-white', tint: 'bg-[#0b1824]' },
  { ground: 'bg-paper-2', ink: 'text-[#12304f]', tint: 'bg-[#3fd0dc]' },
];

/** A speaker as a gig poster: a two-tone portrait, the name set big, the date of the talk along the top. */
function SpeakerCard({ s, c, onOpen, i = 0 }) {
  const media = useRef(null);
  const { lang, isEditing } = useT();
  const value = useValue();
  const name = value(`${lang}.speakersPage.speakers.${s.id}.name`, s.fb.name);
  const tone = POSTER_TONES[i % POSTER_TONES.length];
  const [first, ...rest] = String(name).split(' ');

  return (
    <article className="group relative">
      <div ref={media} className={`relative flex aspect-[3/4] flex-col overflow-hidden rounded-[22px] p-[clamp(14px,1.4vw,20px)] ${tone.ground} ${tone.ink} transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-1 group-hover:-translate-y-1`}>
        <div className="flex items-center justify-between text-[0.78rem] font-extrabold tracking-[0.06em]">
          <span>{lang === 'fr' ? 'EN DIRECT' : 'LIVE'} · XYBERCLAN</span>
          <span>2026</span>
        </div>
        <div className="relative mt-3 flex-1 overflow-hidden rounded-[14px]">
          <div className="absolute inset-0">
            <Portrait
              ck={`${lang}.speakersPage.speakers.${s.id}.image`}
              src={s.image}
              alt={name}
              focus={s.frame.focus}
              zoom={s.frame.zoom}
              className="h-full grayscale contrast-[1.15] transition-[filter,transform] duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
            />
          </div>
          <span aria-hidden="true" className={`pointer-events-none absolute inset-0 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0 ${tone.tint} opacity-70`} />
        </div>
        <p aria-hidden="true" className="mt-3 text-[clamp(1.6rem,2.3vw,2.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
          {first}
          {rest.length > 0 && <span className="block truncate opacity-80">{rest.join(' ')}</span>}
        </p>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className={`min-w-0 ${isEditing ? 'relative z-[2]' : ''}`}>
          <Field ck={`${lang}.speakersPage.speakers.${s.id}.name`} fb={s.fb.name} as="h3" className="t-title text-ink" />
          <p className="t-small mt-1 text-ink-2">{s.enterprise}</p>
        </div>
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper-2 text-ink transition-colors duration-500 group-hover:bg-head group-hover:text-white">
          <RoundIcon d={ICON.plus} className="transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-90" />
        </span>
      </div>
      <button
        type="button"
        onClick={() => onOpen(s.id, media.current)}
        aria-label={`${c.openProfile}: ${name}`}
        data-cursor="Open"
        className="absolute inset-0 z-[1] rounded-[22px] outline-offset-4"
      />
    </article>
  );
}

/* ── The line-up: on wide screens the section holds still and the portraits travel past;
      the brand's spark pill fills as they go. Phones get a plain stack. ── */
function Lineup({ items, c, onOpen }) {
  const root = useRef(null);
  const wrap = useRef(null);
  const track = useRef(null);
  const { isEditing } = useT();

  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const cards = track.current.children;
    gsap.from(cards, {
      y: 70, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: EASE.out,
      scrollTrigger: { trigger: track.current, start: 'top 85%', once: true },
    });
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, track.current.scrollWidth - wrap.current.clientWidth);
      const st = { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.8, invalidateOnRefresh: true };
      gsap.to(track.current, { x: () => -distance(), ease: 'none', scrollTrigger: { ...st, pin: true } });
      gsap.fromTo(root.current.querySelector('[data-spark]'), { scaleX: 0.12 }, { scaleX: 1, ease: 'none', scrollTrigger: st });
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [isEditing] });

  const layout = isEditing
    ? 'grid gap-x-[var(--gap)] gap-y-14 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid gap-x-[var(--gap)] gap-y-14 sm:grid-cols-2 lg:flex lg:w-max lg:gap-x-[clamp(20px,2.2vw,40px)]';

  return (
    <section ref={root} aria-labelledby="lineup-title" className="overflow-hidden pb-[var(--section)] lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-0 lg:pt-[calc(var(--nav-h)+24px)]">
      <div className="shell">
        <div className="grid gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
          <T k="speakersPage.lineupLabel" fb={c.lineupLabel} as="p" className="t-small text-ink-2 lg:col-span-3 lg:pt-2" />
          <Heading id="lineup-title" k="speakersPage.lineupTitle" fb={c.lineupTitle} className="t-headline text-head lg:col-span-9" />
        </div>
        <div ref={wrap} className="mt-[clamp(40px,4.5vw,72px)]">
          <ul ref={track} className={layout}>
            {items.map((s, i) => (
              <li key={s.id} className={`lg:w-[min(22vw,46svh,400px)] lg:shrink-0 ${i % 2 ? 'lg:mt-12' : ''}`}>
                <SpeakerCard s={s} c={c} onOpen={onOpen} i={i} />
              </li>
            ))}
          </ul>
        </div>
        {!isEditing && (
          <div aria-hidden="true" className="mt-10 hidden h-2 w-[min(320px,30%)] overflow-hidden rounded-full bg-paper-3 lg:block">
            <div data-spark className="h-full w-full origin-left rounded-full" style={{ background: 'linear-gradient(90deg, rgba(34,196,210,0.15), var(--brand-cyan))' }} />
          </div>
        )}
      </div>
    </section>
  );
}

/* ── The event: the theme asked as one big question, the panel who answered it, the poster taped up ── */
function Webinar({ c, items }) {
  const root = useRef(null);
  const { isEditing, lang } = useT();
  useBrandMotion(root, [lang]);
  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
    tl.from(root.current.querySelector('[data-bubble]'), { scale: 0.6, transformOrigin: '20% 100%', autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)' })
      .from(root.current.querySelectorAll('[data-panel] > li'), { y: 30, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)', stagger: 0.08 }, '-=0.4')
      .from(root.current.querySelector('[data-poster]'), { rotate: 12, y: 80, autoAlpha: 0, duration: 1, ease: 'back.out(1.3)' }, 0.2);
  }, { scope: root, dependencies: [isEditing] });
  const panel = items.filter((s) => s.image && !/\.svg$/i.test(s.image)).slice(0, 4);
  const ask = `https://wa.me/237654269488?text=${encodeURIComponent(lang === 'fr' ? 'Bonjour XyberClan, j’aimerais intervenir à votre prochain événement.' : 'Hi XyberClan, I would like to speak at your next event.')}`;

  return (
    <section ref={root} aria-labelledby="webinar-title" className="panel-wrap pb-[clamp(24px,3vw,48px)]">
      <div className="panel bg-navy px-[var(--margin)] py-[clamp(64px,8vw,130px)] text-white">
        <div className="mx-auto grid max-w-[1700px] gap-y-16 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
          <div className="lg:col-span-6">
            <p className="t-small flex flex-wrap gap-x-2 font-semibold text-cyan">
              <T k="speakersPage.webinarLabel" fb={c.webinarLabel} />
              <span aria-hidden="true">·</span>
              <T k="speakersPage.webinarDate" fb={c.webinarDate} as="time" dateTime="2026-07-10" />
            </p>
            <T id="webinar-title" k="speakersPage.webinarTitle" fb={c.webinarTitle} as="h2" className="t-headline mt-5 max-w-[14ch] text-cyan" />
            <div data-bubble className="relative mt-10 rounded-[28px] rounded-bl-[8px] bg-white p-[clamp(20px,2.4vw,34px)] text-[#12304f]">
              <T k="speakersPage.webinarTheme" fb={c.webinarTheme} as="p" className="text-[clamp(1.5rem,2.4vw,2.3rem)] font-extrabold leading-[1.1] tracking-[-0.04em]" />
            </div>
            <ul data-panel className="mt-5 flex items-center gap-3">
              {panel.map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4">
                  <Portrait ck={`${lang}.speakersPage.speakers.${s.id}.image`} src={s.image} alt="" focus={s.frame.focus} zoom={(s.frame.zoom || 1) * 1.5} center className="h-10 w-10 rounded-full" />
                  <span className="hidden text-[0.85rem] font-bold sm:inline">{String(s.fb.name).split(' ')[0]}</span>
                </li>
              ))}
            </ul>
            <T k="speakersPage.webinarText" fb={c.webinarText} as="p" className="t-lead mt-8 max-w-[44ch] text-white/85" />
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button to="/events" variant="light" size="lg"><T k="eventsPage.title" /></Button>
              <a href={ask} target="_blank" rel="noopener noreferrer" className="text-[1rem] font-semibold text-white underline decoration-cyan decoration-2 underline-offset-[6px] hover:text-cyan">
                {lang === 'fr' ? 'Vous voulez intervenir au prochain ?' : 'Want to speak at our next event?'}
              </a>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div data-poster className="relative mx-auto w-[min(100%,620px)] rotate-[3deg] rounded-[10px] bg-white p-3 pb-12 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
              <span aria-hidden="true" className="absolute -top-4 left-1/2 h-8 w-32 -translate-x-1/2 rotate-[-4deg] rounded-[4px] bg-cyan/80" />
              <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-paper">
                <Img k="speakersPage.webinarImage" src={WEBINAR_IMAGE} alt={c.webinarAlt} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <p className="absolute bottom-3 left-4 text-[0.95rem] font-extrabold tracking-[-0.02em] text-[#12304f]">10.07.2026</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Logo({ s }) {
  if (!s.logo || TEXT_LOGOS.includes(s.logo)) return <p className="t-title">{s.enterprise}</p>;
  return (
    <span className="inline-flex h-16 items-center rounded-full bg-white px-5">
      <img src={s.logo} alt={s.enterprise} loading="lazy" className="h-11 w-auto max-w-[200px] object-contain" />
    </span>
  );
}

function SpeakerDetail({ s, c, titleId }) {
  const { lang } = useT();
  const socials = (s.socials || []).filter((x) => isLink(x.url));
  return (
    <>
      <div data-stagger className="flex flex-col gap-3">
        <Field id={titleId} ck={`${lang}.speakersPage.speakers.${s.id}.name`} fb={s.fb.name} as="h2" className="t-headline max-w-[14ch]" />
        <Field ck={`${lang}.speakersPage.speakers.${s.id}.role`} fb={s.fb.role} as="p" className="t-lead text-accent" />
      </div>
      <Field data-stagger ck={`${lang}.speakersPage.speakers.${s.id}.description`} fb={s.fb.description} as="p" multiline className="t-body max-w-[62ch] text-ink-2" />
      <div data-stagger className="mt-auto flex flex-col gap-5 rounded-card bg-paper-2 p-[clamp(20px,2.4vw,32px)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <T k="speakersPage.connect" as="p" className="t-small text-ink-3" />
          <Logo s={s} />
        </div>
        {(s.link || socials.length > 0) && (
          <div className="flex flex-wrap gap-3">
            {s.link && <ProfileLink href={`https://${s.link}`} name="Website">{s.link}</ProfileLink>}
            {socials.map((x) => <ProfileLink key={x.url} href={x.url} name="LinkedIn">{x.name}</ProfileLink>)}
          </div>
        )}
      </div>
    </>
  );
}

export default function SpeakersPage() {
  const { tr, lang } = useT();
  const c = copy[lang] || copy.en;
  const items = useSpeakers();
  const [active, setActive] = useState(null);
  const titleId = useId();
  const open = useCallback((id, origin) => setActive({ id, origin }), []);
  const close = useCallback(() => {
    setActive(null);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);
  const step = (dir) => setActive((a) => {
    const i = items.findIndex((s) => s.id === a.id);
    return { id: items[(i + dir + items.length) % items.length].id, origin: a.origin };
  });
  const current = active && items.find((s) => s.id === active.id);

  return (
    <Page title={tr('speakersPage.metaTitle')} description={tr('speakersPage.metaDesc')}>
      <Intro />
      <Lineup items={items} c={c} onOpen={open} />
      <Webinar c={c} items={items} />

      {current && (
        <PersonDrawer
          itemKey={current.id}
          titleId={titleId}
          origin={active.origin}
          label={<T k="speakersPage.label" />}
          labels={{ close: tr('speakersPage.close', c.close), prev: c.prev, next: c.next }}
          onClose={close}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          media={(
            <Portrait
              ck={`${lang}.speakersPage.speakers.${current.id}.image`}
              src={current.image}
              alt={current.fb.name}
              focus={current.frame.focus}
              zoom={current.frame.zoom}
              className="aspect-[4/3] md:aspect-[4/5]"
            />
          )}
        >
          <SpeakerDetail s={current} c={c} titleId={titleId} />
        </PersonDrawer>
      )}
    </Page>
  );
}
