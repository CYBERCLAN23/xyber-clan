import { useRef } from 'react';
import { T, useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { stats } from './statsData';

/** One flap of the board: a digit on a navy tile, split across the middle like the real thing. */
function Flap({ ch, accent = false }) {
  return (
    <span className={`relative grid h-[1.32em] w-[0.86em] place-items-center overflow-hidden rounded-[0.12em] bg-[#0e2346] ${accent ? 'text-cyan' : 'text-white'}`}>
      <span data-flap data-final={ch} className="block leading-none [backface-visibility:hidden]">{ch}</span>
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[0.03em] -translate-y-1/2 bg-[#081733]" />
      <span aria-hidden="true" className="absolute left-0 top-1/2 h-[0.14em] w-[0.05em] -translate-y-1/2 rounded-r-full bg-[#081733]" />
      <span aria-hidden="true" className="absolute right-0 top-1/2 h-[0.14em] w-[0.05em] -translate-y-1/2 rounded-l-full bg-[#081733]" />
    </span>
  );
}

/**
 * Stats: a departures board. Each figure is a row of flaps that clatter through the digits
 * and land on the number when the board comes into view.
 */
export default function Stats() {
  const root = useRef(null);
  const { tr, lang, isEditing } = useT();
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const flaps = [...root.current.querySelectorAll('[data-flap]')];
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current.querySelector('[data-board]'), start: 'top 75%', once: true } });
    flaps.forEach((f, i) => {
      const final = f.dataset.final;
      if (!/\d/.test(final)) {
        tl.from(f, { rotateX: -90, autoAlpha: 0, duration: 0.3, ease: 'back.out(2)' }, 0.9 + i * 0.05);
        return;
      }
      const spins = 6 + (i % 4) * 2;
      for (let s = 0; s <= spins; s += 1) {
        const digit = s === spins ? final : String((+final + s + 3) % 10);
        tl.to(f, { rotateX: -90, duration: 0.045, ease: 'power1.in' }, i * 0.06 + s * 0.09)
          .call(() => { f.textContent = digit; }, null, i * 0.06 + s * 0.09 + 0.045)
          .to(f, { rotateX: 0, duration: 0.045, ease: 'power1.out' }, i * 0.06 + s * 0.09 + 0.045);
      }
    });
  }, { scope: root, dependencies: [isEditing] });

  return (
    <section ref={root} aria-labelledby="stats-title" className="py-[clamp(80px,10vw,150px)]">
      <div className="panel-wrap">
        <div className="panel relative overflow-hidden bg-navy px-[var(--margin)] py-[clamp(64px,8vw,120px)] text-white">
          <div className="mx-auto grid max-w-[1700px] gap-y-14 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
            <div className="lg:col-span-5">
              <T k="stats.badge" as="p" className="sr-only" />
              <Eyebrow onDark className="mb-5">{lang === 'fr' ? 'En chiffres' : 'In numbers'}</Eyebrow>
              <Headline
                id="stats-title"
                text={tr('stats.title')}
                onDark
                className="t-display max-w-[10ch]"
                editable={<T id="stats-title" k="stats.title" as="h2" className="t-display max-w-[12ch] text-cyan" />}
              />
              <T data-rise k="stats.subtitle" as="p" className="t-lead mt-7 max-w-[28ch] text-white/85" />
            </div>

            {/* The board */}
            <dl data-board className="grid gap-x-[var(--gap)] gap-y-10 sm:grid-cols-2 lg:col-span-7" style={{ perspective: '600px' }}>
              {stats.map((s, i) => {
                const chars = [...String(s.value), ...(s.suffix ? [s.suffix] : [])];
                return (
                  <div key={s.key} className="flex flex-col-reverse gap-4">
                    <dt className="whitespace-pre-line text-[1rem] font-semibold leading-snug text-white/80">
                      <T k={`stats.items.${i}.label`} fb={lang === 'fr' ? s.labelFr : s.label} />
                    </dt>
                    <dd className="m-0 flex gap-[0.08em] text-[clamp(3.4rem,6.4vw,6.4rem)] font-extrabold tracking-[-0.02em]">
                      <span className="sr-only">{s.value}{s.suffix}</span>
                      <span aria-hidden="true" className="flex gap-[0.08em]">
                        {chars.map((ch, k) => <Flap key={k} ch={ch} accent={!/\d/.test(ch)} />)}
                      </span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
