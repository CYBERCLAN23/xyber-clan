import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PageHero } from '../../brand/kit';
import { BrowserTabs } from '../../brand/heroStages';
import Page from '../../components/site/Page';
import Button from '../../components/ui/Button';
import { SplitText, Reveal } from '../../components/ui/Reveal';
import { T, useT } from '../../lib/content';
import { G } from '../../brand/geometry';
import { gsap, ScrollTrigger, Flip, useGSAP, EASE, reducedMotion, finePointer } from '../../lib/motion';
import { projects, CATEGORIES } from './data';
import copy, { say } from './copy';
import ProjectMedia from './ProjectMedia';
import ProjectDialog from './ProjectDialog';

/** Column spans for the n-th visible project: pairs alternate wide/narrow; a lone last one runs full width. */
function spanFor(i, n) {
  if (n === 1 || (i === n - 1 && n % 2 === 1)) return 'md:col-span-12';
  const wideFirst = Math.floor(i / 2) % 2 === 0;
  const wide = (i % 2 === 0) === wideFirst;
  return wide ? 'md:col-span-6 lg:col-span-7' : 'md:col-span-6 lg:col-span-5';
}

function Filters({ active, onPick, c }) {
  const { tr } = useT();
  const count = (cat) => (cat === 'All' ? projects.length : projects.filter((p) => p.category === cat).length);
  return (
    <div>
      <T k="portfolioPage.filterLabel" as="p" id="filter-label" className="t-small mb-4 text-ink-3" />
      <div role="group" aria-labelledby="filter-label" className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const on = cat === active;
          const label = cat === 'All' ? tr('portfolioPage.categories.all', 'All') : say(c, cat);
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(cat)}
              className={`relative isolate inline-flex h-11 items-center gap-2 rounded-full px-5 text-[0.95rem] font-medium transition-colors duration-500 ease-[var(--ease-out)] active:scale-[0.97] ${
                on ? 'text-white dark:text-[#0b1824]' : 'bg-paper-2 text-ink hover:bg-paper-3'
              }`}
            >
              {on && <span data-flip-id="pill" aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-head" />}
              {label}
              <span className={`tabular text-[0.8rem] ${on ? 'opacity-70' : 'text-ink-3'}`}>{count(cat)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const KIND = { 'AI Chatbot': 'chat', Cybersecurity: 'phone', 'Developer Tool': 'terminal' };
const hostOf = (p) => {
  try { if (p.url && p.url !== '#') return new URL(p.url).host.replace(/^www\./, ''); } catch { /* fall through */ }
  return `${p.client.toLowerCase().replace(/[^a-z0-9]+/g, '')}.xyberclan.dev`;
};

/** The project on the device it lives on: a browser window, a phone, or a chat window. */
function Device({ project, c }) {
  const kind = KIND[project.category] || 'browser';
  const live = project.status === 'Live' && (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2bd47d]/15 px-2.5 py-1 text-[0.75rem] font-bold text-[#16a35b]">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2bd47d]" />{c.live}
    </span>
  );
  if (kind === 'phone') {
    return (
      <span className="grid h-full w-full place-items-center bg-paper-3 py-[6%]">
        <span className="relative block h-full max-h-[560px] w-auto rounded-[38px] bg-[#0b1824] p-[10px] shadow-[0_30px_60px_-30px_rgba(18,48,79,0.6)]" style={{ aspectRatio: '9 / 18' }}>
          <span className="relative block h-full w-full overflow-hidden rounded-[30px]"><ProjectMedia project={project} /></span>
          <span aria-hidden="true" className="absolute left-1/2 top-[18px] h-5 w-20 -translate-x-1/2 rounded-full bg-[#0b1824]" />
        </span>
      </span>
    );
  }
  if (kind === 'terminal') {
    return (
      <span className="flex h-full w-full flex-col bg-paper-3 p-[5%]">
        <span data-ui className="flex flex-1 flex-col overflow-hidden rounded-[20px] bg-[#0b1824] shadow-[0_30px_60px_-34px_rgba(18,48,79,0.55)]">
          <span className="flex items-center gap-3 bg-white/[0.06] px-4 py-3">
            <span aria-hidden="true" className="flex gap-1.5">{['#ff6b5e', '#ffbd2e', '#28c840'].map((x) => <span key={x} className="h-2.5 w-2.5 rounded-full" style={{ background: x }} />)}</span>
            <span className="flex-1 truncate text-center font-mono text-[0.8rem] text-white/60">{project.client.toLowerCase()}-cli</span>
            <span className="rounded-full bg-cyan/15 px-2.5 py-1 text-[0.75rem] font-bold text-cyan">{say(c, project.status)}</span>
          </span>
          <span className="relative block flex-1 overflow-hidden">
            <code className="absolute left-[6%] top-[9%] font-mono text-[clamp(1rem,1.6vw,1.35rem)] text-white">
              <span className="text-cyan">~</span> <span className="text-white/50">$</span> {project.client.toLowerCase()}
              <span aria-hidden="true" className="ml-1 inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-cyan" />
            </code>
            <span data-zoom className="absolute bottom-0 right-[4%] block h-[88%] origin-bottom will-change-transform">
              <img src={project.image} alt={project.client} loading="lazy" decoding="async" className="h-full w-auto max-w-none object-contain object-bottom" />
            </span>
          </span>
        </span>
      </span>
    );
  }
  if (kind === 'chat') {
    return (
      <span className="flex h-full w-full flex-col bg-paper-3 p-[5%]">
        <span className="flex flex-1 flex-col overflow-hidden rounded-[24px] bg-paper-2 shadow-[0_30px_60px_-34px_rgba(18,48,79,0.55)]">
          <span className="flex items-center justify-between gap-3 px-5 py-4">
            <span className="flex items-center gap-3">
              <span className="relative block h-9 w-9 overflow-hidden rounded-full"><ProjectMedia project={project} size="thumb" /></span>
              <span className="text-[0.95rem] font-extrabold text-ink">{project.client}</span>
            </span>
            {live}
          </span>
          <span className="flex flex-1 flex-col justify-end gap-3 bg-paper px-5 py-5">
            <span className="max-w-[75%] self-end rounded-[18px] rounded-br-[6px] bg-head px-4 py-2.5 text-[0.92rem] font-semibold text-white">{c.chatAsk}</span>
            <span className="max-w-[80%] rounded-[18px] rounded-bl-[6px] bg-paper-2 px-4 py-2.5 text-[0.92rem] text-ink">{project.description}</span>
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className="flex h-full w-full flex-col overflow-hidden bg-paper-2">
      <span className="flex items-center gap-3 px-4 py-3">
        <span aria-hidden="true" className="flex gap-1.5">{['#ff6b5e', '#ffbd2e', '#28c840'].map((x) => <span key={x} className="h-2.5 w-2.5 rounded-full" style={{ background: x }} />)}</span>
        <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-paper px-3.5 py-1.5 text-[0.82rem] font-semibold text-ink-2">
          <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-head" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
          <span className="truncate">{hostOf(project)}</span>
        </span>
        {live}
      </span>
      <span className="relative block flex-1"><ProjectMedia project={project} /></span>
    </span>
  );
}

function ProjectCard({ project, span, hidden, onOpen, c }) {
  return (
    <li data-flip-id={`p${project.id}`} data-card className={`col-span-12 ${span} ${hidden ? 'hidden' : ''}`}>
      <button
        type="button"
        onClick={() => onOpen(project)}
        aria-haspopup="dialog"
        data-cursor={c.view}
        className="group block w-full text-left"
      >
        <span data-plate className="relative block aspect-[4/3] overflow-hidden rounded-[26px] shadow-[0_30px_60px_-40px_rgba(18,48,79,0.5)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-1.5 sm:aspect-auto sm:h-[clamp(340px,36vw,620px)]">
          <Device project={project} c={c} />
        </span>
        <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="text-[clamp(1.4rem,2vw,1.9rem)] font-extrabold tracking-[-0.04em] text-head">{project.client}</span>
          <span className="t-small font-semibold text-ink-2">{say(c, project.category)} · {say(c, project.geography)}</span>
        </span>
        <span className="t-small mt-2 line-clamp-2 block max-w-[62ch] text-ink">{project.description}</span>
      </button>
    </li>
  );
}

function Work({ c }) {
  const root = useRef(null);
  const flipState = useRef(null);
  const { isEditing, tr, lang } = useT();
  const [active, setActive] = useState('All');
  const [open, setOpen] = useState(null);

  const visible = useMemo(() => projects.filter((p) => active === 'All' || p.category === active), [active]);

  const pick = (cat) => {
    if (cat === active) return;
    if (!isEditing && !reducedMotion()) flipState.current = Flip.getState(root.current.querySelectorAll('[data-flip-id]'));
    setActive(cat);
  };

  // Filter re-layout: cards glide to their new places; leavers shrink away, newcomers grow in.
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      targets: root.current.querySelectorAll('[data-flip-id]'),
      duration: 0.9,
      ease: EASE.out,
      absolute: true,
      scale: false,
      simple: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.7, delay: 0.15, ease: EASE.out }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.9, duration: 0.4, ease: EASE.soft }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [active]);

  // Signature: each project grows into place as it arrives, its picture settling inside the plate.
  // On fine pointers the picture leans toward the pointer.
  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const cleanups = [];
    root.current.querySelectorAll('[data-card]').forEach((card) => {
      const plate = card.querySelector('[data-plate]');
      const zoom = card.querySelector('[data-zoom]');
      gsap.fromTo(plate, { scale: 0.88 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top 100%', end: 'top 45%', scrub: 0.7 },
      });
      gsap.fromTo(zoom, { scale: 1.28 }, {
        scale: 1.06, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      if (finePointer()) {
        const xTo = gsap.quickTo(zoom, 'x', { duration: 0.8, ease: 'power3.out' });
        const yTo = gsap.quickTo(zoom, 'y', { duration: 0.8, ease: 'power3.out' });
        const move = (e) => {
          const r = plate.getBoundingClientRect();
          xTo(((e.clientX - r.left) / r.width - 0.5) * -22);
          yTo(((e.clientY - r.top) / r.height - 0.5) * -22);
        };
        const leave = () => { xTo(0); yTo(0); };
        plate.addEventListener('pointermove', move);
        plate.addEventListener('pointerleave', leave);
        cleanups.push(() => { plate.removeEventListener('pointermove', move); plate.removeEventListener('pointerleave', leave); });
      }
    });
    gsap.from(root.current.querySelector('[data-filters]'), { y: 24, autoAlpha: 0, duration: 1, delay: 0.7, ease: EASE.out });
    return () => cleanups.forEach((fn) => fn());
  }, { scope: root, dependencies: [isEditing] });

  const index = open ? visible.findIndex((p) => p.id === open.id) : -1;
  const list = index === -1 ? projects : visible;
  const at = open ? list.findIndex((p) => p.id === open.id) : -1;
  const next = open ? list[(at + 1) % list.length] : null;

  return (
    <div ref={root}>
      <PageHero
        eyebrow={lang === 'fr' ? 'Nos réalisations' : 'Our work'}
        title={tr('portfolioPage.title')}
        accent={1}
        word={lang === 'fr' ? 'projets' : 'work'}
        tags={lang === 'fr' ? ['#réalisations', '#livré'] : ['#ourwork', '#shipped']}
        lead={<T k="portfolioPage.subtitle" as="p" />}
        stage={<BrowserTabs lang={lang} />}
        editable={<T k="portfolioPage.title" as="h1" className="t-display" />}
      />
      <div data-filters className="shell pb-[clamp(40px,5vw,72px)] pt-[clamp(48px,6vw,88px)]">
        <Filters active={active} onPick={pick} c={c} />
      </div>

      <section aria-label={c.projects(visible.length)} className="shell pb-[var(--section)]">
        <p className="sr-only" aria-live="polite">{c.projects(visible.length)}</p>
        <ul className="grid grid-cols-12 gap-x-[var(--gap)] gap-y-[clamp(48px,6vw,96px)]">
          {projects.map((p) => {
            const i = visible.indexOf(p);
            return (
              <ProjectCard
                key={p.id}
                project={p}
                hidden={i === -1}
                span={i === -1 ? '' : spanFor(i, visible.length + 1)}
                onOpen={setOpen}
                c={c}
              />
            );
          })}
          <CtaTile span={spanFor(visible.length, visible.length + 1)} />
        </ul>
      </section>

      {open && (
        <ProjectDialog project={open} next={next} onNext={() => setOpen(next)} onClose={() => setOpen(null)} c={c} />
      )}
    </div>
  );
}

/**
 * The last plate in the wall is the visitor's own: a blue field where the clan
 * figure rises, leading to the project form. It joins the re-layout when filtering.
 */
function CtaTile({ span }) {
  const root = useRef(null);
  const { isEditing, lang } = useT();
  const [typed, setTyped] = useState('');
  const full = lang === 'fr' ? 'votre-entreprise.cm' : 'your-business.cm';
  useGSAP(() => {
    if (isEditing || reducedMotion()) { setTyped(full); return; }
    const fig = root.current.querySelector('[data-figure]');
    gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 30%', scrub: 0.8 } })
      .fromTo(fig.querySelector('[data-body]'), { yPercent: 60, scaleY: 0.35, transformOrigin: '50% 100%' }, { yPercent: 0, scaleY: 1, ease: EASE.out }, 0)
      .fromTo(fig.querySelector('[data-head]'), { y: -420, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'bounce.out' }, 0.3);
    const o = { n: 0 };
    gsap.to(o, { n: full.length, duration: 1.4, ease: 'none', onUpdate: () => setTyped(full.slice(0, Math.round(o.n))), scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
  }, { scope: root, dependencies: [isEditing, lang] });

  return (
    <li ref={root} data-flip-id="cta" data-card className={`col-span-12 ${span}`}>
      <div data-plate className="@container relative flex min-h-[460px] flex-col overflow-hidden rounded-[26px] bg-navy text-white sm:h-[clamp(340px,36vw,620px)]">
        <div className="flex items-center gap-3 px-4 py-3">
          <span aria-hidden="true" className="flex gap-1.5">{['#ff6b5e', '#ffbd2e', '#28c840'].map((x) => <span key={x} className="h-2.5 w-2.5 rounded-full" style={{ background: x }} />)}</span>
          <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[0.85rem] font-semibold text-white">
            <span className="truncate">{typed}</span><span aria-hidden="true" className="-ml-1.5 h-4 w-[2px] bg-cyan" />
          </span>
        </div>
        <div className="relative flex flex-1 flex-col p-[clamp(24px,3vw,44px)]">
          <div className="relative z-[1] flex max-w-[30ch] flex-col">
            <T k="portfolioPage.ctaBadge" as="p" className="t-small mb-4 font-semibold text-cyan" />
            <Reveal>
              <T id="portfolio-cta" k="portfolioPage.ctaHeading" as="h2" className="text-[clamp(1.9rem,6.2cqw,3.6rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-cyan" />
            </Reveal>
          </div>
          <div className="relative z-[1] mt-auto pt-8">
            <Button to="/start-project" variant="light" size="lg" arrow={false}><T k="portfolioPage.ctaLink" /></Button>
          </div>
          <div data-zoom className="pointer-events-none absolute bottom-[-6%] right-[-4%] w-[min(46%,300px)]">
            <svg data-figure viewBox="1585 565 390 400" className="w-full overflow-visible" aria-hidden="true">
              <path data-body d={G.body} fill="var(--brand-cyan)" />
              <g data-head><ellipse {...G.head} fill="var(--brand-blue)" stroke="var(--navy)" strokeWidth="22" /></g>
            </svg>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function PortfolioPage() {
  const { lang } = useT();
  const c = copy[lang] || copy.en;
  return (
    <Page title={c.metaTitle} description={c.metaDescription}>
      <Work c={c} />
    </Page>
  );
}
