import { useMemo, useRef } from 'react';
import { PageHero } from '../../brand/kit';
import { BoardingPass } from '../../brand/heroStages';
import Page from '../../components/site/Page';
import Button from '../../components/ui/Button';
import Link from '../../components/ui/Link';
import { Reveal, SplitText } from '../../components/ui/Reveal';
import { T, Img, useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import Timeline from './Timeline';
import { copy } from './copy';
import { INCEPTION_YEAR, CTA_ROUTE, DEFAULT_OBJECT_POSITION } from './data';

/** Opening: the title, the lead and the two figures of the story so far. */
function Opening({ count, c }) {
  const { tr, lang } = useT();
  return (
    <PageHero
        eyebrow={lang === 'fr' ? 'Notre histoire' : 'Our story'}
      title={tr('journey.title')}
      accent={1}
      word={lang === 'fr' ? 'histoire' : 'story'}
      tags={[lang === 'fr' ? '#notrehistoire' : '#ourstory', `#${INCEPTION_YEAR}`]}
      lead={<T k="journey.subtitle" as="p" />}
      stage={<BoardingPass count={count} lang={lang} inception={INCEPTION_YEAR} />}
      editable={<T k="journey.title" as="h1" className="t-display" />}
    >
      <T k="journey.heroTag" fb="The Story So Far" as="p" className="sr-only" />
      <p className="sr-only">
        <T k="journeyPage.statInception" fb={c.inception} /> {INCEPTION_YEAR} · <T k="journeyPage.statMilestones" fb={c.milestones} /> {count}
      </p>
    </PageHero>
  );
}

/** Closing chapter on a cyan field: the next milestone is the visitor's project. */
function NextChapter({ last, lastIdx, c }) {
  const { t, lang, isEditing } = useT();
  const ref = useRef(null);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const img = ref.current.querySelector('[data-cta-media] img');
    if (img) {
      gsap.fromTo(img, { scale: 1.18 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    }
  }, { scope: ref, dependencies: [isEditing] });

  const recent = events.map((ev, i) => ({ ev, i })).slice(-4);
  const nextYear = new Date().getFullYear() + 1;
  return (
    <section ref={ref} aria-labelledby="journey-cta" className="panel-wrap pb-[clamp(24px,3vw,48px)]">
      <div className="panel bg-navy px-[var(--margin)] py-[clamp(64px,8vw,130px)] text-white">
        <div className="mx-auto grid max-w-[1700px] gap-y-12 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
          <div className="lg:col-span-5">
            <T k="journeyPage.whatsNext" fb={c.whatsNext} as="p" className="t-small mb-5 font-semibold text-cyan" />
            <h2 id="journey-cta" className="t-headline max-w-[16ch] text-cyan">
              <T k="journeyPage.ctaTitle" fb={t.journey.ctaTitle} />
            </h2>
            <T k="journeyPage.ctaDesc" fb={t.journey.ctaDesc} multiline as="p" className="t-lead mt-6 max-w-[34ch] whitespace-pre-line text-white/85" />
          </div>

          {/* The departures board: where we have been, and the next flight, which is yours */}
          <div data-board className="rounded-[24px] bg-[#0b1a33] p-[clamp(14px,2vw,26px)] lg:col-span-7">
            <div className="grid grid-cols-[6.5rem_1fr_auto] gap-x-4 px-3 pb-3 text-[0.78rem] font-bold tracking-[0.06em] text-white/55">
              <span>{lang === 'fr' ? 'DATE' : 'DATE'}</span>
              <span>{lang === 'fr' ? 'DESTINATION' : 'DESTINATION'}</span>
              <span>{lang === 'fr' ? 'STATUT' : 'STATUS'}</span>
            </div>
            <ol className="flex flex-col gap-1.5">
              {recent.map(({ ev, i }) => (
                <li key={i} data-row className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-x-4 rounded-[12px] bg-white/5 px-3 py-3">
                  <span className="tabular truncate text-[0.88rem] font-bold text-cyan"><T k={`journeyPage.event${i}.date`} fb={ev.date} /></span>
                  <span className="truncate text-[0.98rem] font-bold"><T k={`journeyPage.event${i}.title`} fb={ev.title} /></span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[0.78rem] font-bold text-white/80">{lang === 'fr' ? 'Arrivé' : 'Arrived'}</span>
                </li>
              ))}
              <li data-row>
                <Link to={CTA_ROUTE} className="group grid grid-cols-[6.5rem_1fr_auto] items-center gap-x-4 rounded-[12px] bg-cyan px-3 py-4 text-[#0b1824] transition-transform duration-300 hover:scale-[1.01]">
                  <span className="tabular text-[0.88rem] font-extrabold">{nextYear}</span>
                  <span className="text-[1.05rem] font-extrabold">{lang === 'fr' ? 'Votre projet' : 'Your project'} →</span>
                  <span className="rounded-full bg-[#0b1824] px-3 py-1 text-[0.78rem] font-extrabold text-cyan">{lang === 'fr' ? 'Embarquement' : 'Now boarding'}</span>
                </Link>
              </li>
            </ol>
            <div className="mt-6 px-1">
              <Button to={CTA_ROUTE} variant="light" size="lg">
                <T k="journeyPage.ctaButton" fb={t.nav.getStarted} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function JourneyPage() {
  const { t, tr, lang } = useT();
  const c = copy[lang] || copy.en;
  const events = useMemo(() => t.journey?.events || [], [t]);
  const lastIdx = events.length - 1;

  return (
    <Page title={tr('journeyPage.metaTitle', c.metaTitle)} description={tr('journeyPage.metaDesc', c.metaDesc)}>
      <Opening count={events.length} c={c} />
      <Timeline events={events} />
      <NextChapter last={events[lastIdx]} lastIdx={lastIdx} c={c} events={events} />
    </Page>
  );
}
