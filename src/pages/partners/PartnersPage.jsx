import { useRef } from 'react';
import { PageHero } from '../../brand/kit';
import { PostcardFan } from '../../brand/heroStages';
import Page from '../../components/site/Page';
import { SplitText, Reveal } from '../../components/ui/Reveal';
import { T, Img, useT } from '../../lib/content';
import { useScrollTo } from '../../lib/SmoothScroll';
import { gsap, useGSAP, EASE, reducedMotion } from '../../lib/motion';
import { IMAGES } from './data';
import copy from './copy';
import { HultStory, GehmitStory, DivLabsStory } from './Stories';
import JoinChapter from './JoinChapter';
import { PartnerLedger, CloudChapter } from './Ledger';

/** One partner on the wall: its logo on a white disc (the mark's head), large, on a tone step. */
function WallTile({ id, name, role, cursor, onGo, children }) {
  return (
    <li>
      <a
        href={`#${id}`}
        onClick={(e) => { e.preventDefault(); onGo(`#${id}`); }}
        data-cursor={cursor}
        className="group flex h-full flex-col rounded-media bg-paper-2 p-[clamp(20px,2.2vw,36px)] transition-colors duration-500 ease-[var(--ease-out)] hover:bg-paper-3 focus-visible:bg-paper-3 active:scale-[0.99]"
      >
        <span className="flex aspect-[5/4] items-center justify-center">
          <span data-disc className="grid aspect-square w-[64%] max-w-[300px] place-items-center overflow-hidden rounded-full bg-white text-[#141516] transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.05]">
            {children}
          </span>
        </span>
        <span className="mt-6 flex items-end justify-between gap-4">
          <span className="flex flex-col gap-1">
            <span className="t-title">{name}</span>
            <span className="t-small text-ink-2">{role}</span>
          </span>
          <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
            <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-y-0.5">
              <path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </span>
      </a>
    </li>
  );
}

function Intro({ c }) {
  const { tr, lang } = useT();


  return (
    <>
    <PageHero
        eyebrow={lang === 'fr' ? 'Partenaires' : 'Partners'}
      title={tr('partnersPage.title')}
      accent={1}
      word={lang === 'fr' ? 'alliés' : 'allies'}
      tags={lang === 'fr' ? ['#partenaires', '#ensemble'] : ['#partners', '#together']}
      lead={<T k="partnersPage.hero.description" fb={c.heroDescription} as="p" />}
      stage={<PostcardFan lang={lang} />}
      editable={<T k="partnersPage.title" as="h1" className="t-display" />}
    />
    </>
  );
}

export default function PartnersPage() {
  const { lang } = useT();
  const c = copy[lang] || copy.en;
  return (
    <Page title={c.metaTitle} description={c.metaDescription}>
      <Intro c={c} />
      <PartnerLedger />
      <CloudChapter />
      <HultStory c={c} />
      <GehmitStory c={c} />
      <DivLabsStory c={c} />
      <JoinChapter c={c} />
    </Page>
  );
}
