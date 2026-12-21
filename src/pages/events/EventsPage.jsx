import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PageHero, Headline, RoundArrow, useBrandMotion } from '../../brand/kit';
import { TearCalendar } from '../../brand/heroStages';
import Page from '../../components/site/Page';
import Button from '../../components/ui/Button';
import { T, Img, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import { useScrollTo } from '../../lib/SmoothScroll';
import { gsap, ScrollTrigger, Flip, useGSAP, EASE, reducedMotion } from '../../lib/motion';
import EventDialog from './EventDialog';
import { copy } from './copy';
import {
  DEFAULT_OBJECT_POSITION, PARTNER_ROUTE, SPEAKERS_ROUTE, IMAGE_FIX, EVENT_DATES,
  eventStart, eventYear, eventMonth, isUpcoming, calendarLink,
} from './data';

const localeOf = (lang) => (lang === 'fr' ? 'fr-FR' : 'en-GB');
const monthName = (m, lang, style = 'long') => {
  const s = new Date(2000, m, 1).toLocaleDateString(localeOf(lang), { month: style }).replace('.', '');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const newestFirst = (a, b) => {
  if (a.start && b.start) return b.start - a.start || a.idx - b.idx;
  if (a.start) return -1;
  if (b.start) return 1;
  return a.idx - b.idx;
};

/** Opening: badge, title, lead and the two hero figures (all on the old PageHero keys). */
function Opening({ count, c, items = [] }) {
  const { t, tr, lang, isEditing } = useT();
  const ep = t.eventsPage || {};
  const title = tr('eventsPage.hero.title', ep.title);
  return (
    <PageHero
        eyebrow={lang === 'fr' ? 'Événements & actualités' : 'Events & news'}
      title={title}
      accent={1}
      word={lang === 'fr' ? 'live' : 'live'}
      tags={lang === 'fr' ? ['#événements', '#communauté'] : ['#events', '#community']}
      lead={<T ck={`${lang}.eventsPage.hero.subtitle`} fb={ep.subtitle} as="p" />}
      stage={<TearCalendar items={items} lang={lang} />}
      editable={<T ck={`${lang}.eventsPage.hero.title`} fb={ep.title} as="h1" className="t-display" />}
    >
      <T ck={`${lang}.eventsPage.hero.badge`} fb={ep.badge} as="p" className="sr-only" />
      <p className="flex items-baseline gap-3 rounded-full bg-paper-2 py-2.5 pl-3 pr-5">
        <span className="rounded-full bg-head px-3 py-1 text-[1rem] font-extrabold tabular text-white dark:text-[#0b1824]"><T ck={`${lang}.eventsPage.hero.stats.0.value`} fb={`${count}+`} /></span>
        <span className="text-[0.95rem] font-semibold text-ink"><T ck={`${lang}.eventsPage.hero.stats.0.label`} fb={c.statEvents} /></span>
      </p>
    </PageHero>
  );
}

/**
 * Coming up: the page after the hero's calendar. With nothing announced it hangs blank,
 * a question mark circled in pen; with a date it shows that date. It swings on its rings
 * as it arrives.
 */
function Upcoming({ upcoming, onOpen, c }) {
  const root = useRef(null);
  const { tr, lang } = useT();
  const next = upcoming[0];
  useBrandMotion(root, [lang, upcoming.length]);

  useGSAP(() => {
    if (reducedMotion()) return;
    gsap.from(root.current.querySelector('[data-sheet]'), {
      rotate: -12, y: -24, autoAlpha: 0, transformOrigin: '50% 0%', duration: 1.6, ease: 'elastic.out(1, 0.45)',
      scrollTrigger: { trigger: root.current, start: 'top 72%', once: true },
    });
  }, { scope: root });

  const exactDay = next && /^\d{4}-\d{2}-\d{2}$/.test(EVENT_DATES[next.id] || '');
  return (
    <section ref={root} aria-labelledby="events-upcoming" className="shell py-[clamp(72px,9vw,150px)]">
      <div className="grid gap-y-16 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
        <div className="lg:col-span-7">
          <Headline
            id="events-upcoming"
            text={tr('eventsPage.upcomingTitle', c.upcomingTitle)}
            className="t-headline"
            editable={<T k="eventsPage.upcomingTitle" fb={c.upcomingTitle} as="h2" id="events-upcoming" className="t-headline text-head" />}
          />
          {upcoming.length ? (
            <>
              <T k="eventsPage.upcomingSome" fb={c.upcomingSome} as="p" data-rise className="t-lead mt-6 max-w-[40ch] text-ink" />
              <ul className="mt-9 flex flex-col gap-3">
                {upcoming.map((it) => (
                  <li key={it.idx} data-rise className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--r-card)] bg-paper-2 p-5 md:p-6">
                    <div className="min-w-0">
                      <p className="text-[0.9rem] font-semibold text-ink-2"><T k={`eventsPage.article${it.idx}.type`} fb={it.raw.type} /> · <T k={`eventsPage.article${it.idx}.date`} fb={it.raw.date} /></p>
                      <h3 className="t-title mt-1.5 text-ink"><T k={`eventsPage.article${it.idx}.title`} fb={it.raw.title} /></h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => onOpen(it.idx)} size="sm">{c.viewDetails}</Button>
                      {it.calendar && <Button href={it.calendar} variant="secondary" size="sm">{c.addToCalendar}</Button>}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <T k="eventsPage.upcomingNone" fb={c.upcomingNone} as="p" data-rise className="t-lead mt-6 max-w-[40ch] text-ink" />
          )}
          <div data-rise className="mt-10 flex flex-wrap gap-3">
            <Button to={PARTNER_ROUTE} size="lg"><T k="eventsPage.ctaPartner" fb={c.partner} /></Button>
            <Button to={SPEAKERS_ROUTE} variant="secondary" size="lg"><T k="eventsPage.ctaSpeakers" fb={c.speak} /></Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div data-sheet className="relative mx-auto w-full max-w-[280px] sm:max-w-[360px]">
            <div className="relative flex aspect-[4/5] flex-col overflow-hidden rounded-[24px] bg-paper-2 shadow-[0_30px_60px_-36px_rgba(18,48,79,0.55)]">
              <div className="flex items-center justify-between bg-head px-6 pb-4 pt-6 text-white dark:text-[#0b1824]">
                <span className="text-[1rem] font-extrabold tracking-[-0.02em]">{next?.start ? next.start.getFullYear() : c.blankTop}</span>
                <span className="text-[0.9rem] font-bold capitalize">{next?.start ? next.start.toLocaleDateString(localeOf(lang), { month: 'long' }) : '· · ·'}</span>
              </div>
              <div className="relative grid flex-1 place-items-center px-6">
                {next?.start ? (
                  <span className="tabular text-[clamp(5.5rem,11vw,9rem)] font-extrabold capitalize leading-none tracking-[-0.06em] text-ink">
                    {exactDay ? next.start.getDate() : monthName(next.start.getMonth(), lang, 'short')}
                  </span>
                ) : (
                  <span className="relative grid place-items-center">
                    <span aria-hidden="true" className="text-[clamp(6rem,12vw,9.5rem)] font-extrabold leading-none tracking-[-0.06em] text-ink/15">?</span>
                    <svg viewBox="0 0 200 180" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 w-[clamp(150px,15vw,200px)] max-w-none -translate-x-1/2 -translate-y-1/2 overflow-visible text-head">
                      <path data-draw d="M118 22 C70 10 22 40 20 92 C18 140 62 168 108 162 C156 156 184 120 178 78 C172 38 132 16 92 24" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                    </svg>
                  </span>
                )}
              </div>
              <div className="px-6 pb-7 text-center">
                <p className="line-clamp-2 text-[1.05rem] font-extrabold leading-snug tracking-[-0.02em] text-ink">{next ? next.title : c.blankTitle}</p>
                {!next && <p className="mt-1.5 text-[0.9rem] leading-snug text-ink-2">{c.blankNote}</p>}
              </div>
            </div>
            {/* binder rings, as on the calendar above */}
            <span aria-hidden="true" className="absolute -top-3 left-[24%] h-8 w-3.5 rounded-full bg-ink" />
            <span aria-hidden="true" className="absolute -top-3 right-[24%] h-8 w-3.5 rounded-full bg-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** One event in the diary: its picture whole (posters are never cropped), what it was, and a way in. */
function Row({ it, onOpen, c }) {
  const { isEditing } = useT();
  return (
    <article data-row className="group relative flex flex-col gap-4 rounded-[var(--r-card)] bg-paper-2 p-2.5 transition-colors duration-500 ease-[var(--ease-out)] hover:bg-paper-3 sm:flex-row sm:items-center sm:gap-7 sm:p-3 sm:pr-7">
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[calc(var(--r-card)-8px)] bg-paper-3 sm:w-[clamp(190px,24vw,320px)]">
        <Img
          k={`eventsPage.article${it.idx}.image`}
          src={it.cover}
          alt=""
          style={{ objectPosition: it.objectPosition }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.05]"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-2.5 pb-3 sm:px-0 sm:py-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9rem] font-semibold text-ink-2">
          <span className="rounded-full bg-paper px-3 py-1 text-[0.8rem] font-bold text-head"><T k={`eventsPage.article${it.idx}.type`} fb={it.raw.type} /></span>
          <T k={`eventsPage.article${it.idx}.date`} fb={it.raw.date} />
        </p>
        <h3 className="t-title text-ink">
          <button
            type="button"
            onClick={() => onOpen(it.idx)}
            className={`text-left transition-colors duration-300 group-hover:text-head focus-visible:outline-none ${isEditing ? '' : "after:absolute after:inset-0 after:rounded-[var(--r-card)] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[var(--focus)] focus-visible:after:[outline-style:solid]"}`}
          >
            <T k={`eventsPage.article${it.idx}.title`} fb={it.raw.title} />
          </button>
        </h3>
        <T k={`eventsPage.article${it.idx}.description`} fb={it.raw.description} multiline as="p" className="t-body line-clamp-2 max-w-[62ch] text-ink-2" />
      </div>
      <RoundArrow className="hidden h-12 w-12 sm:grid" />
    </article>
  );
}

/**
 * The year book: pick a year and its twelve months flip down like calendar pages, each
 * saying how many events it held; a month takes you to its page of the diary below,
 * where every event sits with its picture, newest first.
 */
function YearBook({ past, onOpen, c }) {
  const root = useRef(null);
  const wall = useRef(null);
  const flipState = useRef(null);
  const changed = useRef(false);
  const { tr, lang, isEditing } = useT();
  const scrollTo = useScrollTo();
  useBrandMotion(root, [lang]);

  const years = useMemo(() => {
    const keys = [...new Set(past.map((p) => p.year).filter(Boolean))].sort((a, b) => b - a).map(String);
    if (past.some((p) => !p.year)) keys.push('earlier');
    return keys;
  }, [past]);
  const [picked, setPicked] = useState(null);
  const active = years.includes(picked) ? picked : years[0];

  const inYear = useMemo(
    () => past.filter((p) => (active === 'earlier' ? !p.year : String(p.year) === active)),
    [past, active],
  );
  const counts = useMemo(() => Array.from({ length: 12 }, (_, m) => inYear.filter((p) => p.month === m).length), [inYear]);
  const groups = useMemo(() => {
    const months = [...new Set(inYear.map((p) => p.month).filter((m) => m != null))].sort((a, b) => b - a);
    const out = months.map((m) => ({ id: `ev-${active}-${m}`, month: m, items: inYear.filter((p) => p.month === m).sort(newestFirst) }));
    const loose = inYear.filter((p) => p.month == null);
    if (loose.length) out.push({ id: `ev-${active}-x`, month: null, items: loose });
    return out;
  }, [inYear, active]);

  const now = new Date();
  const isNow = (m) => Number(active) === now.getFullYear() && m === now.getMonth();

  const choose = (y) => {
    if (y === active) return;
    if (!reducedMotion()) flipState.current = Flip.getState('[data-flip-id="events-year"]');
    changed.current = true;
    setPicked(y);
  };

  useLayoutEffect(() => {
    if (!flipState.current) return;
    Flip.from(flipState.current, { targets: '[data-flip-id="events-year"]', duration: 0.6, ease: EASE.out });
    flipState.current = null;
  }, [active]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const pages = wall.current ? wall.current.querySelectorAll('[data-page]') : [];
    const rows = [...root.current.querySelectorAll('[data-row]')];
    const flip = { rotateX: -100, transformOrigin: '50% 0%', autoAlpha: 0, duration: 0.8, ease: 'back.out(1.3)', stagger: 0.04 };
    if (changed.current) {
      if (pages.length) gsap.from(pages, flip);
      gsap.from(rows, { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.05, ease: EASE.out, delay: 0.15 });
      return;
    }
    if (pages.length) gsap.from(pages, { ...flip, scrollTrigger: { trigger: wall.current, start: 'top 85%', once: true } });
    const below = rows.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    gsap.set(below, { y: 40, autoAlpha: 0 });
    ScrollTrigger.batch(below, {
      start: 'top 92%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07, ease: EASE.out, overwrite: true }),
    });
  }, { scope: root, dependencies: [active, isEditing, lang, past.length], revertOnUpdate: true });

  return (
    <section ref={root} aria-labelledby="events-past" className="shell pb-[clamp(96px,12vw,200px)]">
      <div className="grid gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <p className="t-small text-ink-2 lg:col-span-3 lg:pt-3">
          <T ck={`${lang}.eventsPage.hero.transitionLabel`} fb={c.transitionLabel} />
        </p>
        <div className="lg:col-span-9">
          <Headline
            id="events-past"
            text={tr('eventsPage.pastTitle', c.pastTitle)}
            className="t-headline"
            editable={<T k="eventsPage.pastTitle" fb={c.pastTitle} as="h2" id="events-past" className="t-headline text-head" />}
          />
          <T k="eventsPage.pastLead" fb={c.pastLead} as="p" data-rise className="t-lead mt-6 max-w-[44ch] text-ink" />
        </div>
      </div>

      <div className="mt-[clamp(40px,5vw,72px)] lg:grid lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <div role="group" aria-label={c.yearsLabel} className="flex flex-wrap gap-2 lg:col-span-9 lg:col-start-4">
          {years.map((y) => {
            const on = active === y;
            const n = y === 'earlier' ? past.filter((p) => !p.year).length : past.filter((p) => String(p.year) === y).length;
            return (
              <button
                key={y}
                type="button"
                aria-pressed={on}
                onClick={() => choose(y)}
                className={`relative isolate inline-flex h-12 items-center gap-2.5 rounded-full pl-5 pr-2 text-[1rem] font-extrabold tracking-[-0.02em] transition-[color,background-color,transform] duration-300 active:scale-[0.97] ${on ? 'text-white dark:text-[#0b1824]' : 'bg-paper-2 text-ink hover:bg-paper-3'}`}
              >
                {on && <span data-flip-id="events-year" aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-head" />}
                <span className="tabular">{y === 'earlier' ? c.earlier : y}</span>
                <span className={`grid h-8 min-w-8 place-items-center rounded-full px-2 text-[0.8rem] tabular ${on ? 'bg-white/20' : 'bg-paper-3 text-ink-2'}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {active !== 'earlier' ? (
        <ol ref={wall} aria-label={active} className="mt-6 grid grid-cols-4 gap-2 [perspective:1400px] sm:grid-cols-6 md:gap-3 lg:grid-cols-12">
          {counts.map((n, m) => {
            const today = isNow(m);
            const look = `flex aspect-[4/5] w-full flex-col overflow-hidden rounded-[14px] ${n ? 'bg-paper-2 shadow-[0_16px_30px_-22px_rgba(18,48,79,0.6)]' : 'bg-paper-2/45'} ${today ? 'ring-2 ring-cyan ring-offset-2 ring-offset-paper' : ''}`;
            const inner = (
              <>
                <span className={`block px-1 py-1.5 text-center text-[0.8rem] font-bold capitalize ${n ? 'bg-head text-white dark:text-[#0b1824]' : 'text-ink-3'}`}>{monthName(m, lang, 'short')}</span>
                <span className="grid flex-1 place-items-center">
                  {n
                    ? <span className="tabular text-[clamp(1.8rem,2.8vw,2.8rem)] font-extrabold leading-none tracking-[-0.05em] text-ink">{n}</span>
                    : <span className="h-1.5 w-1.5 rounded-full bg-ink/15" />}
                </span>
                {today && <span className="pb-2 text-center text-[0.72rem] font-extrabold text-head">{c.now}</span>}
              </>
            );
            return (
              <li key={m} data-page>
                {n ? (
                  <button
                    type="button"
                    onClick={() => scrollTo(`#ev-${active}-${m}`)}
                    aria-label={`${c.goTo} ${monthName(m, lang)} ${active}: ${c.count(n)}`}
                    className={`${look} transition-transform duration-500 ease-[var(--ease-spring)] hover:-translate-y-1.5 active:scale-[0.97]`}
                  >
                    {inner}
                  </button>
                ) : (
                  <div aria-hidden="true" className={look}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="t-body mt-6 max-w-[52ch] text-ink-2 lg:ml-[calc((100%+var(--gap))*3/12)]">{c.earlierNote}</p>
      )}

      <div className="mt-[clamp(56px,7vw,112px)] flex flex-col gap-[clamp(56px,6vw,96px)]">
        {groups.map((g) => (
          <div key={g.id} id={g.id} className="grid scroll-mt-[calc(var(--nav-h)+24px)] gap-y-5 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
            <div className="lg:col-span-3">
              <div className="lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
                <h3 className="text-[clamp(1.9rem,3.2vw,3.2rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-head">
                  {active === 'earlier' ? c.earlier : g.month == null ? c.duringYear(active) : monthName(g.month, lang)}
                </h3>
                <p className="mt-2 text-[0.95rem] font-semibold text-ink-2">
                  {active !== 'earlier' && <span className="tabular">{active} · </span>}{c.count(g.items.length)}
                </p>
              </div>
            </div>
            <ol className="flex flex-col gap-3 lg:col-span-9">
              {g.items.map((it) => (
                <li key={it.idx}><Row it={it} onOpen={onOpen} c={c} /></li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function EventsPage() {
  const { t, tr, lang } = useT();
  const { getContent } = useCMS();
  const c = copy[lang] || copy.en;
  const articles = useMemo(() => t.eventsPage?.articles || [], [t]);
  const [now] = useState(() => new Date());
  const [openIdx, setOpenIdx] = useState(null);

  // Each article with its CMS-resolved text and pictures (so the dialog shows admin edits too).
  const items = useMemo(() => {
    const other = lang === 'en' ? 'fr' : 'en';
    return articles.map((a, idx) => {
      const key = (f, l = lang) => `${l}.eventsPage.article${idx}.${f}`;
      // Cover is the article's main photo (for GDG the event photo, not the logo screenshot).
      const fix = IMAGE_FIX[lang]?.[a.id];
      const cover = fix || a.image || a.images?.[0];
      const imgs = [cover, ...(a.images || []).filter((src) => src !== cover)];
      const coverNow = getContent(key('image'), getContent(key('image', other), cover));
      const title = getContent(key('title'), a.title);
      const description = getContent(key('description'), a.description);
      const upcoming = isUpcoming(a.id, now);
      return {
        idx,
        id: a.id,
        raw: a,
        type: getContent(key('type'), a.type),
        date: getContent(key('date'), a.date),
        title,
        description,
        cover,
        images: [coverNow, ...(fix ? [] : imgs.slice(1))],
        objectPosition: a.objectPosition || DEFAULT_OBJECT_POSITION,
        speakers: a.speakers || [],
        url: a.url && a.url !== '#' ? a.url : null,
        start: eventStart(a.id),
        year: eventYear(a.id),
        month: eventMonth(a.id),
        upcoming,
        calendar: upcoming ? calendarLink(a.id, title, description) : null,
      };
    });
  }, [articles, lang, getContent, now]);

  const upcoming = useMemo(() => items.filter((i) => i.upcoming).sort((a, b) => a.start - b.start), [items]);
  const past = useMemo(() => items.filter((i) => !i.upcoming).sort(newestFirst), [items]);
  const open = items.find((i) => i.idx === openIdx);

  return (
    <Page title={tr('eventsPage.metaTitle', c.metaTitle)} description={tr('eventsPage.metaDesc', c.metaDesc)}>
      <Opening count={articles.length} c={c} items={items} />
      <Upcoming upcoming={upcoming} onOpen={setOpenIdx} c={c} />
      <YearBook past={past} onOpen={setOpenIdx} c={c} />
      {open && <EventDialog key={open.idx} ev={open} c={c} calendar={open.calendar} onClose={() => setOpenIdx(null)} />}
    </Page>
  );
}
