import { useRef, useState } from 'react';
import Link from '../../components/ui/Link';
import { Doodle, Headline, useBrandMotion } from '../../brand/kit';
import { T, useT } from '../../lib/content';
import { gsap, useGSAP, reducedMotion, finePointer } from '../../lib/motion';

const WHATSAPP = '237654269488';

const NEEDS = {
  en: [['web', 'a website'], ['mobile', 'a mobile app'], ['design', 'a brand identity'], ['cybersec', 'a security audit'], ['hardware', 'a network setup'], ['training', 'a tech training']],
  fr: [['web', 'un site web'], ['mobile', 'une application mobile'], ['design', 'une identité visuelle'], ['cybersec', 'un audit de sécurité'], ['hardware', 'une installation réseau'], ['training', 'une formation tech']],
};
const COPY = {
  en: { hi: 'Hi XyberClan, I need', for: 'for', place: 'my online shop', send: 'Send it to us', form: 'Or fill in the full form', need: 'What you need', what: 'What it is for', fallback: 'my project' },
  fr: { hi: 'Bonjour XyberClan, il me faut', for: 'pour', place: 'ma boutique en ligne', send: 'Nous l’envoyer', form: 'Ou remplir le formulaire complet', need: 'Votre besoin', what: 'Pour quoi', fallback: 'mon projet' },
};

/**
 * The close: one deep navy field where the visitor finishes our sentence. They pick what
 * they need and say what it is for, and the big round button sends that sentence to us on
 * WhatsApp. The full form stays one link away.
 */
export default function Cta() {
  const { lang, isEditing, tr } = useT();
  const copy = COPY[lang] || COPY.en;
  const needs = NEEDS[lang] || NEEDS.en;
  const [need, setNeed] = useState(needs[0][0]);
  const [what, setWhat] = useState('');
  const root = useRef(null);
  useBrandMotion(root, [lang]);

  const needText = (needs.find(([k]) => k === need) || needs[0])[1];
  const sentence = `${copy.hi} ${needText} ${copy.for} ${what.trim() || copy.fallback}.`;
  const href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(sentence)}`;

  useGSAP(() => {
    if (isEditing || reducedMotion()) return undefined;
    const btn = root.current.querySelector('[data-big]');
    gsap.from(btn, {
      scale: 0.4, rotate: -30, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: btn, start: 'top 90%', once: true },
    });
    if (!finePointer()) return undefined;
    const x = gsap.quickTo(btn, 'x', { duration: 0.7, ease: 'back.out(2)' });
    const y = gsap.quickTo(btn, 'y', { duration: 0.7, ease: 'back.out(2)' });
    const onMove = (e) => {
      const r = btn.getBoundingClientRect();
      x((e.clientX - (r.left + r.width / 2)) * 0.18);
      y((e.clientY - (r.top + r.height / 2)) * 0.18);
    };
    const onLeave = () => { x(0); y(0); };
    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerleave', onLeave);
    return () => {
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerleave', onLeave);
    };
  }, { scope: root, dependencies: [isEditing] });

  const field = 'mx-[0.15em] rounded-[0.18em] bg-white/10 px-[0.25em] text-cyan outline-none transition-colors duration-300 [field-sizing:content] hover:bg-white/15 focus-visible:bg-white/20 focus-visible:ring-4 focus-visible:ring-cyan/40';

  return (
    <div id="contact">
      <section aria-labelledby="cta-title" className="panel-wrap pb-[clamp(12px,1.5vw,20px)]">
        <div ref={root} className="panel relative isolate overflow-hidden bg-navy text-white">
          <div className="shell py-[clamp(72px,9vw,150px)]">
            <Headline
              id="cta-title"
              text={`${tr('cta.title')} ${tr('cta.titleLine2')}`}
              onDark
              className="t-headline"
              editable={(
                <h2 id="cta-title" className="t-headline text-cyan">
                  <T k="cta.title" as="span" /> <T k="cta.titleLine2" as="span" />
                </h2>
              )}
            />

            <form
              data-rise
              onSubmit={(e) => { e.preventDefault(); window.open(href, '_blank', 'noopener'); }}
              className="mt-[clamp(36px,5vw,72px)] grid items-center gap-y-12 lg:grid-cols-12 lg:gap-x-[var(--gap)]"
            >
              {/* The sentence to finish */}
              <p className="text-[clamp(2rem,4.2vw,4.4rem)] font-extrabold leading-[1.25] tracking-[-0.04em] lg:col-span-8">
                {copy.hi}{' '}
                <span className="relative inline-block">
                  <label className="sr-only" htmlFor="cta-need">{copy.need}</label>
                  <select id="cta-need" value={need} onChange={(e) => setNeed(e.target.value)} className={`${field} cursor-pointer appearance-none pr-[1em]`}>
                    {needs.map(([k, label]) => <option key={k} value={k} className="bg-navy text-[1rem] text-white">{label}</option>)}
                  </select>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute right-[0.35em] top-1/2 h-[0.38em] w-[0.38em] -translate-y-1/2 text-cyan"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>{' '}
                {copy.for}{' '}
                <label className="sr-only" htmlFor="cta-what">{copy.what}</label>
                <input
                  id="cta-what"
                  value={what}
                  onChange={(e) => setWhat(e.target.value)}
                  placeholder={copy.place}
                  maxLength={60}
                  className={`${field} min-w-[4ch] max-w-full placeholder:text-cyan/45`}
                />
                .
              </p>

              {/* The answer: one big round button */}
              <div className="relative flex flex-col items-center gap-7 lg:col-span-4">
                <button
                  data-big
                  type="submit"
                  className="group relative grid aspect-square w-[clamp(200px,20vw,300px)] place-items-center rounded-full bg-cyan text-[#0b1824] transition-[background-color] duration-500 hover:bg-white"
                >
                  <span className="flex flex-col items-center gap-4 px-8 text-center">
                    <span className="relative block h-12 w-12 overflow-hidden">
                      {[0, 1].map((k) => (
                        <svg key={k} viewBox="0 0 16 16" aria-hidden="true" className={`absolute inset-0 h-full w-full transition-transform duration-500 ease-[var(--ease-out)] ${k ? '-translate-x-[130%] group-hover:translate-x-0' : 'group-hover:translate-x-[130%]'}`}>
                          <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ))}
                    </span>
                    <span className="text-[clamp(1.2rem,1.6vw,1.55rem)] font-extrabold leading-[1.1] tracking-[-0.035em]">{copy.send}</span>
                  </span>
                </button>
                <Link to={`/start-project?service=${need}`} className="text-[1rem] font-semibold text-white underline decoration-cyan decoration-2 underline-offset-[6px] transition-colors hover:text-cyan">
                  {copy.form}
                </Link>
                <Doodle kind="burst" className="absolute -top-4 left-[6%] w-[clamp(34px,3vw,50px)] text-white" />
              </div>
            </form>

            <T k="cta.subtitle" as="p" className="t-body mt-[clamp(36px,4vw,60px)] max-w-[44ch] text-white/75" />
          </div>
        </div>
      </section>
    </div>
  );
}
