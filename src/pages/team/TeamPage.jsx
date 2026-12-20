import { useCallback, useId, useMemo, useRef, useState } from 'react';
import Page from '../../components/site/Page';
import { PageHero, wordCount } from '../../brand/kit';
import { ClanCircle } from '../../brand/heroStages';
import Button from '../../components/ui/Button';
import Link from '../../components/ui/Link';
import { Reveal, Words } from '../../components/ui/Reveal';
import { T, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import { gsap, ScrollTrigger, useGSAP, EASE, reducedMotion } from '../../lib/motion';
import { detailedTeam, FOUNDER_IDS, SHORT_NAMES, FRAMING, LEGACY_INDEX, isLink } from './data';
import copy from './copy';
import PersonDrawer from './components/PersonDrawer';
import { Field, Heading, Portrait, ClanFigure, ProfileLink, RoundIcon, ICON, nameCase, useValue } from './components/people';

/**
 * Fallbacks per member: newest edit first, then the earlier site's saved edits,
 * then the translation for the active language, then the original data.
 */
function useMembers() {
  const { t, lang } = useT();
  const { getContent } = useCMS();
  return useMemo(() => {
    const other = lang === 'en' ? 'fr' : 'en';
    const tm = t.teamPage?.members || {};
    return detailedTeam.map((m) => {
      const tr = tm[m.id] || {};
      const idx = LEGACY_INDEX[m.id];
      const legacy = (field, fb) => getContent(`${lang}.detailedTeam.member${idx}.${field}`, getContent(`en.detailedTeam.member${idx}.${field}`, fb));
      return {
        ...m,
        frame: FRAMING[m.id] || { focus: [0.5, 0.4], zoom: 1, face: 2 },
        fb: {
          name: legacy('name', tr.name ?? m.name),
          role: tr.role ?? m.role,
          geography: tr.geography ?? m.geography,
          industry: tr.industry ?? m.industry,
          expertise: tr.expertise ?? m.expertise.slice(0, 3).join(', '),
          description: tr.description ?? m.description,
          image: getContent(`${other}.teamPage.members.${m.id}.image`, legacy('image', m.image)),
        },
      };
    });
  }, [t, lang, getContent]);
}

/** Title line whose words rise in; editable text in CMS mode. */
function TitleLine({ k, className }) {
  const { tr, isEditing } = useT();
  if (isEditing) return <T k={k} className={className} />;
  return <span className={className}><Words text={tr(k)} /></span>;
}

/* ── Opening: the title, then the whole clan drawn as the mark's figure ── */
function Intro({ members, c, onOpen }) {
  const root = useRef(null);
  const { lang, isEditing, tr } = useT();
  const value = useValue();

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const q = (s) => root.current.querySelectorAll(s);
    gsap.timeline({ delay: 0.3 })
      .from(q('[data-fade]'), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08, ease: EASE.out }, 0.45)
      .from(q('[data-body]'), { scaleY: 0, scaleX: 0.55, transformOrigin: '50% 100%', duration: 1.3, stagger: 0.07, ease: 'elastic.out(1, 0.55)' }, 0.6)
      .from(q('[data-head]'), { yPercent: -260, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: 'bounce.out' }, 0.75)
      .from(q('[data-short]'), { y: 10, autoAlpha: 0, duration: 0.8, stagger: 0.05, ease: EASE.out }, 1.1);
  }, { scope: root, dependencies: [isEditing] });

  return (
    <>
    <PageHero
        eyebrow={lang === 'fr' ? 'Notre équipe' : 'The team'}
      title={`${tr('teamPage.title')} ${tr('teamPage.titleBold')}`}
      accent={wordCount(tr('teamPage.titleBold'))}
      word={lang === 'fr' ? 'clan' : 'clan'}
      tags={lang === 'fr' ? ['#leclan', '#ingénieurs'] : ['#theclan', '#engineers']}
      lead={<T k="teamPage.subtitle" as="p" />}
      stage={<ClanCircle lang={lang} />}
      editable={(
        <h1 className="t-display">
          <TitleLine k="teamPage.title" className="block" />
          <TitleLine k="teamPage.titleBold" className="block" />
        </h1>
      )}
    />
    <section ref={root} aria-label={c.indexLabel} className="shell pb-[clamp(88px,11vw,180px)] pt-[clamp(64px,8vw,120px)]">
      <div>
        <T data-fade k="teamPage.indexLabel" fb={c.indexLabel} as="p" className="t-small text-ink-3" />
        <ul className="mt-8 grid grid-cols-5 gap-x-[clamp(10px,1.6vw,28px)] gap-y-10 sm:grid-cols-9">
          {members.map((m) => {
            const name = nameCase(value(`${lang}.teamPage.members.${m.id}.name`, m.fb.name));
            const src = value(`${lang}.teamPage.members.${m.id}.image`, m.fb.image);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => onOpen(m.id, null)}
                  aria-label={`${c.openProfile}: ${name}`}
                  data-cursor="Open"
                  className="group flex w-full flex-col items-center gap-3 rounded-card pb-1 text-center outline-offset-4"
                >
                  <ClanFigure src={src} focus={m.frame.focus} zoom={m.frame.face} />
                  <span data-short className="t-small text-ink-2 transition-colors duration-300 group-hover:text-ink">{SHORT_NAMES[m.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
    </>
  );
}

/* ── Founders: tall portraits, first name set up the side like a film credit ── */
function FounderCard({ m, c, onOpen }) {
  const media = useRef(null);
  const { lang, isEditing } = useT();
  const value = useValue();
  const name = nameCase(value(`${lang}.teamPage.members.${m.id}.name`, m.fb.name));
  const lift = isEditing ? 'relative z-[2]' : '';
  return (
    <article className="group relative">
      <div className="flex items-stretch gap-[clamp(8px,1vw,16px)]">
        <span aria-hidden="true" className="select-none whitespace-nowrap text-[clamp(2.6rem,4.6vw,4.6rem)] font-extrabold leading-[0.85] tracking-[-0.05em] text-head [writing-mode:vertical-rl] rotate-180">
          {SHORT_NAMES[m.id] || name.split(' ')[0]}
        </span>
        <div ref={media} data-media className="relative flex-1 overflow-hidden rounded-media bg-paper-2">
          <div data-rise className="will-change-transform">
            <Portrait
              ck={`${lang}.teamPage.members.${m.id}.image`}
              src={m.fb.image}
              alt={name}
              focus={m.frame.focus}
              zoom={m.frame.zoom}
              center={m.frame.center}
              soon={c.portraitSoon}
              className="aspect-[3/4] transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]"
            />
          </div>
          <span className="absolute right-4 top-4 rotate-[6deg] rounded-full bg-head px-3.5 py-1.5 text-[0.82rem] font-extrabold text-white transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-[-4deg] dark:text-[#0b1824]">
            {lang === 'fr' ? 'Co-fondateur' : 'Co-founder'}
          </span>
        </div>
      </div>
      <div className={`mt-5 pl-[clamp(44px,5.6vw,80px)] ${lift}`}>
        <Field ck={`${lang}.teamPage.members.${m.id}.name`} fb={m.fb.name} format={nameCase} as="h3" className="t-title" />
        <Field ck={`${lang}.teamPage.members.${m.id}.role`} fb={m.fb.role} as="p" className="t-small mt-1.5 text-head" />
        <Field ck={`${lang}.teamPage.members.${m.id}.description`} fb={m.fb.description} as="p" multiline className="t-body mt-4 line-clamp-3 max-w-[46ch] text-ink" />
      </div>
      <button type="button" onClick={() => onOpen(m.id, media.current)} aria-label={`${c.openProfile}: ${name}`} data-cursor="Open" className="absolute inset-0 z-[1] rounded-media outline-offset-4" />
    </article>
  );
}

function Founders({ members, c, onOpen }) {
  const root = useRef(null);
  const { isEditing } = useT();

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    root.current.querySelectorAll('[data-media]').forEach((frame, i) => {
      const st = { trigger: frame, start: 'top bottom', end: 'bottom 35%', scrub: 0.8 };
      gsap.fromTo(frame, { clipPath: 'inset(22% 9% 0% 9% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: st });
      gsap.fromTo(frame.querySelector('[data-rise]'), { yPercent: 8 + i * 2, scale: 1.12 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: st });
    });
    gsap.from(root.current.querySelectorAll('[data-text]'), {
      y: 24, autoAlpha: 0, duration: 1, stagger: 0.09, ease: EASE.out,
      scrollTrigger: { trigger: root.current.querySelector('ul'), start: 'top 70%', once: true },
    });
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section ref={root} aria-labelledby="founders-title" className="shell pb-[var(--section)]">
      <div className="grid gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <T k="teamPage.foundersLabel" fb={c.foundersLabel} as="p" className="t-small text-ink-2 lg:col-span-3 lg:pt-3" />
        <Heading id="founders-title" k="teamPage.foundersTitle" fb={c.foundersTitle} className="t-headline text-head lg:col-span-9 lg:max-w-[16ch]" />
      </div>
      <ul className="mt-[clamp(48px,6vw,104px)] grid gap-x-[var(--gap)] gap-y-16 md:grid-cols-3">
        {members.map((m, i) => (
          <li key={m.id} className={i === 1 ? 'md:pt-[clamp(56px,9vw,160px)]' : i === 2 ? 'md:pt-[clamp(24px,4vw,72px)]' : ''}>
            <div data-text>
              <FounderCard m={m} c={c} onOpen={onOpen} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── A clan member as a trading card: portrait on the front, role and skills on the back ── */
function ClanCard({ m, c, onOpen }) {
  const media = useRef(null);
  const { lang, isEditing } = useT();
  const value = useValue();
  const name = nameCase(value(`${lang}.teamPage.members.${m.id}.name`, m.fb.name));
  const skills = (m.expertise || []).slice(0, 4);
  const flip = isEditing ? '' : 'group-hover:[transform:rotateY(180deg)] group-focus-within:[transform:rotateY(180deg)]';
  return (
    <article className="group relative [perspective:1200px]">
      <div className={`relative transition-transform duration-700 ease-[var(--ease-out)] [transform-style:preserve-3d] ${flip}`}>
        <div ref={media} className="relative overflow-hidden rounded-card bg-paper-2 [backface-visibility:hidden]">
          <Portrait
            ck={`${lang}.teamPage.members.${m.id}.image`}
            src={m.fb.image}
            alt={name}
            focus={m.frame.focus}
            zoom={m.frame.zoom}
            center={m.frame.center}
            soon={c.portraitSoon}
            className="aspect-[4/5]"
          />
          <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-full bg-paper-2 py-2 pl-4 pr-2">
            <span className="truncate text-[0.95rem] font-extrabold tracking-[-0.02em] text-ink">{SHORT_NAMES[m.id] || name}</span>
            <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-head text-white dark:text-[#0b1824]">
              <RoundIcon d={ICON.plus} />
            </span>
          </span>
        </div>
        {!isEditing && (
          <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-card bg-navy p-[clamp(18px,2vw,28px)] text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div>
              <p className="text-[0.82rem] font-semibold text-cyan">{lang === 'fr' ? 'Membre du clan' : 'Clan member'}</p>
              <p className="mt-2 text-[clamp(1.3rem,1.9vw,1.8rem)] font-extrabold leading-[1.05] tracking-[-0.04em]">{name}</p>
              <p className="mt-2 text-[0.95rem] leading-snug text-white/80">{m.fb.role}</p>
            </div>
            <ul className="flex flex-wrap gap-1.5">
              {skills.map((sk) => <li key={sk} className="rounded-full bg-white/12 px-3 py-1.5 text-[0.8rem] font-semibold">{sk}</li>)}
            </ul>
            <p className="text-[0.9rem] font-bold text-cyan">{lang === 'fr' ? 'Ouvrir le profil +' : 'Open profile +'}</p>
          </div>
        )}
      </div>
      <div className={`mt-4 ${isEditing ? 'relative z-[2]' : 'sr-only'}`}>
        <Field ck={`${lang}.teamPage.members.${m.id}.name`} fb={m.fb.name} format={nameCase} as="h3" className="t-title" />
        <Field ck={`${lang}.teamPage.members.${m.id}.role`} fb={m.fb.role} as="p" className="t-small mt-1.5 text-ink-2" />
      </div>
      <button type="button" onClick={() => onOpen(m.id, media.current)} aria-label={`${c.openProfile}: ${name}`} data-cursor="Open" className="absolute inset-0 z-[1] rounded-card outline-offset-4" />
    </article>
  );
}

/* ── The rest of the clan ── */
function Clan({ members, c, onOpen }) {
  return (
    <section aria-labelledby="clan-title" className="shell pb-[var(--section)]">
      <div className="grid gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <T k="teamPage.clanLabel" fb={c.clanLabel} as="p" className="t-small text-ink-2 lg:col-span-3 lg:pt-3" />
        <Heading id="clan-title" k="teamPage.clanTitle" fb={c.clanTitle} className="t-headline text-head lg:col-span-9 lg:max-w-[18ch]" />
      </div>
      <Reveal as="ul" stagger={0.08} className="mt-[clamp(48px,6vw,104px)] grid grid-cols-2 gap-[var(--gap)] lg:grid-cols-3">
        {members.map((m, i) => (
          <li key={m.id} className={i % 3 === 1 ? 'lg:translate-y-[clamp(24px,4vw,64px)]' : ''}>
            <ClanCard m={m} c={c} onOpen={onOpen} />
          </li>
        ))}
      </Reveal>
    </section>
  );
}

/* ── Closing: build your squad. Pick the skills you need; the members who have them step forward. ── */
const SQUAD = [
  { id: 'web', en: 'Websites', fr: 'Sites web', words: ['fullstack', 'front', 'web', 'développeur', 'developer'] },
  { id: 'security', en: 'Security', fr: 'Sécurité', words: ['cyber', 'security', 'sécurité', 'red team'] },
  { id: 'design', en: 'Design', fr: 'Design', words: ['design', 'ui', 'ux', 'visual', 'visuel', 'canva'] },
  { id: 'cloud', en: 'Cloud & networks', fr: 'Cloud & réseaux', words: ['devops', 'network', 'réseau', 'systems', 'systèmes', 'cloud', 'it'] },
  { id: 'ai', en: 'AI & data', fr: 'IA & données', words: ['ai', 'ia', 'data', 'données'] },
  { id: 'events', en: 'Events', fr: 'Événements', words: ['event', 'événement', 'media', 'organis', 'content', 'contenu'] },
];

function Closing({ c, members }) {
  const { lang } = useT();
  const value = useValue();
  const root = useRef(null);
  const [picked, setPicked] = useState(['web', 'security']);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const fits = (m) => {
    const hay = `${m.fb.role} ${(m.expertise || []).join(' ')}`.toLowerCase();
    return picked.some((id) => SQUAD.find((s) => s.id === id).words.some((w) => new RegExp(`(^|[^a-zà-ÿ])${w}`).test(hay)));
  };
  const squad = members.filter(fits);
  const services = picked.map((id) => ({ web: 'web', security: 'cybersec', design: 'design', cloud: 'hardware', ai: 'web', events: 'training' }[id]));

  return (
    <section ref={root} aria-labelledby="squad-title" className="panel-wrap pb-[clamp(24px,3vw,48px)]">
      <div className="panel bg-navy px-[var(--margin)] py-[clamp(64px,8vw,130px)] text-white">
        <div className="mx-auto grid max-w-[1700px] gap-y-12 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
          <div className="lg:col-span-5">
            <Heading id="squad-title" k="teamPage.ctaTitle" fb={c.ctaTitle} className="t-display max-w-[11ch] text-cyan" />
            <T k="teamPage.ctaLead" fb={c.ctaLead} as="p" className="t-lead mt-7 max-w-[34ch] text-white/85" />
            <p className="mt-10 text-[0.95rem] font-bold text-white">{lang === 'fr' ? 'De quoi avez-vous besoin ?' : 'What do you need?'}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SQUAD.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(s.id)}
                    className={`rounded-full px-4 py-2.5 text-[0.95rem] font-bold transition-[background-color,color,transform] duration-300 active:scale-95 ${on ? 'bg-cyan text-[#0b1824]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                  >
                    {on ? '✓ ' : '+ '}{s[lang] || s.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-10 lg:col-span-6 lg:col-start-7">
            <ul aria-live="polite" className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
              {members.map((m) => {
                const on = squad.includes(m);
                const src = value(`${lang}.teamPage.members.${m.id}.image`, m.fb.image);
                return (
                  <li key={m.id} className={`flex flex-col items-center gap-2 text-center transition-[opacity,transform,filter] duration-500 ease-[var(--ease-spring)] ${on ? 'opacity-100' : 'scale-90 opacity-35 grayscale'}`}>
                    <span className={`block w-full overflow-hidden rounded-full ring-4 transition-colors duration-500 ${on ? 'ring-cyan' : 'ring-transparent'}`}>
                      <Portrait ck={`${lang}.teamPage.members.${m.id}.image`} src={src} alt="" focus={m.frame.focus} zoom={m.frame.face || 1.6} center soon="" className="aspect-square" />
                    </span>
                    <span className="text-[0.82rem] font-bold leading-tight">{SHORT_NAMES[m.id]}</span>
                    <span className="sr-only">{on ? (lang === 'fr' ? 'dans l’équipe' : 'in the squad') : ''}</span>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button to={`/start-project?service=${services[0] || 'web'}`} variant="light" size="lg">
                {lang === 'fr' ? `Démarrer avec ces ${squad.length}` : `Start with these ${squad.length}`}
              </Button>
              <Link to="/careers/community-manager" className="text-[1rem] font-semibold text-white underline decoration-cyan decoration-2 underline-offset-[6px] hover:text-cyan">
                <T k="teamPage.ctaJoin" fb={c.ctaJoin} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Drawer content for one member ── */
function MemberDetail({ m, c, titleId }) {
  const { t, lang } = useT();
  const rows = [
    { key: 'role', label: t.teamPage.metaRole, value: m.fb.role },
    { key: 'geography', label: t.teamPage.metaGeography, value: m.fb.geography },
    { key: 'industry', label: t.teamPage.metaIndustry, value: m.fb.industry },
    { key: 'expertise', label: t.teamPage.metaExpertise, value: m.fb.expertise },
  ];
  const more = m.expertise.slice(3);
  const socials = m.socials.filter((s) => isLink(s.url));

  return (
    <>
      <Field data-stagger id={titleId} ck={`${lang}.teamPage.members.${m.id}.name`} fb={m.fb.name} format={nameCase} as="h2" className="t-headline max-w-[14ch]" />
      <dl data-stagger className="grid gap-x-8 gap-y-6 rounded-card bg-paper-2 p-[clamp(20px,2.4vw,32px)] sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-1.5">
            <dt className="t-small text-ink-3">
              <T ck={`${lang}.teamPage.metaLabels.${row.key}`} fb={row.label} />
            </dt>
            <dd className="t-body m-0 text-ink">
              <Field ck={`${lang}.teamPage.members.${m.id}.${row.key}`} fb={row.value} />
            </dd>
          </div>
        ))}
      </dl>
      <Field data-stagger ck={`${lang}.teamPage.members.${m.id}.description`} fb={m.fb.description} as="p" multiline className="t-body max-w-[62ch] text-ink-2" />
      {more.length > 0 && (
        <div data-stagger className="flex flex-col gap-3">
          <T k="teamPage.moreSkills" fb={c.moreSkills} as="p" className="t-small text-ink-3" />
          <ul className="flex flex-wrap gap-2">
            {more.map((skill) => (
              <li key={skill} className="rounded-full bg-paper-2 px-4 py-2 text-[0.95rem] text-ink">{skill}</li>
            ))}
          </ul>
        </div>
      )}
      {(socials.length > 0 || isLink(m.portfolio)) && (
        <div data-stagger className="mt-auto flex flex-wrap items-center gap-3 pt-2">
          {socials.map((s) => <ProfileLink key={s.name} href={s.url} name={s.name} />)}
          {isLink(m.portfolio) && (
            <Button href={m.portfolio} size="md"><T k="teamPage.visitPortfolio" /></Button>
          )}
        </div>
      )}
    </>
  );
}

export default function TeamPage() {
  const { tr, lang } = useT();
  const c = copy[lang] || copy.en;
  const members = useMembers();
  const founders = FOUNDER_IDS.map((id) => members.find((m) => m.id === id));
  const clan = members.filter((m) => !FOUNDER_IDS.includes(m.id));
  const order = [...founders, ...clan];
  const [active, setActive] = useState(null); // { id, origin }
  const titleId = useId();

  const open = useCallback((id, origin) => setActive({ id, origin }), []);
  const close = useCallback(() => {
    setActive(null);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);
  const step = (dir) => setActive((a) => {
    const i = order.findIndex((m) => m.id === a.id);
    return { id: order[(i + dir + order.length) % order.length].id, origin: a.origin };
  });
  const current = active && members.find((m) => m.id === active.id);

  return (
    <Page title={tr('teamPage.metaTitle', c.metaTitle)} description={tr('teamPage.metaDesc', c.metaDesc)}>
      <Intro members={order} c={c} onOpen={open} />
      <Founders members={founders} c={c} onOpen={open} />
      <Clan members={clan} c={c} onOpen={open} />
      <Closing c={c} members={order} />

      {current && (
        <PersonDrawer
          itemKey={current.id}
          titleId={titleId}
          origin={active.origin}
          label={<T k="teamPage.teamLabel" />}
          labels={{ close: tr('teamPage.close', c.close), prev: c.prev, next: c.next }}
          onClose={close}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          media={(
            <Portrait
              ck={`${lang}.teamPage.members.${current.id}.image`}
              src={current.fb.image}
              alt={nameCase(current.fb.name)}
              focus={current.frame.focus}
              zoom={current.frame.zoom}
              center={current.frame.center}
              soon={c.portraitSoon}
              className="aspect-[4/3] md:aspect-[4/5]"
            />
          )}
        >
          <MemberDetail m={current} c={c} titleId={titleId} />
        </PersonDrawer>
      )}
    </Page>
  );
}
