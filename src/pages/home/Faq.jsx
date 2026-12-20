import { useEffect, useRef, useState } from 'react';
import Button from '../../components/ui/Button';
import { Eyebrow, Headline, useBrandMotion } from '../../brand/kit';
import { T, useT } from '../../lib/content';
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../../lib/motion';
import { faqs, WHATSAPP_QUESTION } from './faqData';

const COPY = {
  en: { hello: 'Hi! I’m Moshi. Tap a question and I’ll answer it right here.', status: 'Answers in a second', pick: 'Pick a question', done: 'That’s everything I know by heart. For the rest, write to the team.', more: 'Still have questions?', chat: 'Chat with the team' },
  fr: { hello: 'Salut ! Moi c’est Moshi. Touchez une question et je réponds ici.', status: 'Répond en une seconde', pick: 'Choisissez une question', done: 'C’est tout ce que je sais par cœur. Pour le reste, écrivez à l’équipe.', more: 'Encore des questions ?', chat: 'Écrire à l’équipe' },
};

function Avatar() {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-paper">
      <img src="/brand/mascot.webp" alt="" className="h-[86%] w-[86%] object-contain" />
    </span>
  );
}

function Bubble({ from, children }) {
  const me = from === 'me';
  return (
    <li data-bubble className={`flex items-end gap-3 ${me ? 'flex-row-reverse' : ''}`}>
      {!me && <Avatar />}
      <div className={`max-w-[min(80%,34rem)] rounded-[22px] px-5 py-3.5 text-[1rem] leading-[1.55] ${me ? 'rounded-br-[6px] bg-head font-semibold text-white dark:text-[#0b1824]' : 'rounded-bl-[6px] bg-paper text-ink'}`}>
        {children}
      </div>
    </li>
  );
}

/**
 * FAQ as a conversation with Moshi. The questions wait as chips under the chat; tap one,
 * it is sent, Moshi types for a moment, and the answer arrives as a reply.
 * In the editor the questions and answers are listed plainly so they can be edited.
 */
export default function Faq() {
  const { lang, tr, isEditing } = useT();
  const copy = COPY[lang] || COPY.en;
  const root = useRef(null);
  const log = useRef(null);
  const [thread, setThread] = useState([]);
  const [typing, setTyping] = useState(false);
  const asked = new Set(thread.filter((m) => m.from === 'me').map((m) => m.n));
  useBrandMotion(root, [lang]);

  const ask = (n) => {
    if (typing || asked.has(n)) return;
    setThread((t) => [...t, { from: 'me', n }]);
    setTyping(true);
    const wait = reducedMotion() ? 150 : 650 + Math.min(900, tr(`faq.items.${n}.answer`).length * 2);
    window.setTimeout(() => {
      setTyping(false);
      setThread((t) => [...t, { from: 'moshi', n }]);
    }, wait);
  };

  // Keep the newest message in view, inside the chat only.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [thread, typing]);

  // The first question asks itself when the chat comes into view, so it never starts empty.
  useGSAP(() => {
    if (isEditing) return undefined;
    const st = ScrollTrigger.create({ trigger: log.current, start: 'top 75%', once: true, onEnter: () => ask(0) });
    return () => st.kill();
  }, { scope: root, dependencies: [isEditing, lang] });

  // Each new bubble pops in.
  useEffect(() => {
    if (reducedMotion() || !log.current) return;
    const last = log.current.querySelector('li[data-bubble]:last-of-type');
    if (last) gsap.from(last, { y: 16, scale: 0.92, transformOrigin: '0% 100%', autoAlpha: 0, duration: 0.45, ease: 'back.out(1.8)' });
  }, [thread.length, typing]);

  const left = faqs.map((_, n) => n).filter((n) => !asked.has(n));

  return (
    <section ref={root} id="faq" aria-labelledby="faq-title" className="py-[clamp(80px,10vw,160px)]">
      <div className="shell grid gap-y-12 lg:grid-cols-12 lg:gap-x-[var(--gap)]">
        <div className="flex flex-col gap-6 lg:col-span-5">
          <T k="faq.badge" as="p" className="sr-only" />
          <Eyebrow>{lang === 'fr' ? 'Questions fréquentes' : 'Questions'}</Eyebrow>
          <Headline
            id="faq-title"
            text={tr('faq.title')}
            className="t-display max-w-[10ch]"
            editable={<T id="faq-title" k="faq.title" as="h2" className="t-display" />}
          />
          <T data-rise k="faq.subtitle" as="p" className="t-lead max-w-[28ch] text-ink" />
          <div data-rise className="mt-4 flex flex-col items-start gap-4">
            <p className="text-[1.05rem] font-bold text-ink">{copy.more}</p>
            <Button href={WHATSAPP_QUESTION} arrow={false}>{copy.chat}</Button>
          </div>
        </div>

        <div data-rise className="lg:col-span-7">
          {isEditing ? (
            <ul className="flex flex-col gap-4">
              {faqs.map((_, n) => (
                <li key={n} className="rounded-[var(--r-card)] bg-paper-2 p-6">
                  <T k={`faq.items.${n}.question`} as="p" className="font-bold text-ink" />
                  <T k={`faq.items.${n}.answer`} as="p" className="t-body mt-2 text-ink" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col overflow-hidden rounded-[var(--r-panel)] bg-paper-2">
              {/* The chat header */}
              <div className="flex items-center gap-3 px-6 py-5 md:px-8">
                <Avatar />
                <div>
                  <p className="text-[1.05rem] font-extrabold leading-tight tracking-[-0.02em] text-ink">Moshi · XyberClan</p>
                  <p className="flex items-center gap-2 text-[0.85rem] text-ink-2">
                    <span className="h-2 w-2 rounded-full bg-[#2bd47d]" aria-hidden="true" />
                    {copy.status}
                  </p>
                </div>
              </div>

              {/* The conversation */}
              <ol ref={log} data-lenis-prevent role="log" aria-live="polite" className="flex h-[clamp(380px,44vh,480px)] flex-col gap-4 overflow-y-auto bg-paper-3 px-5 py-6 [scrollbar-width:thin] md:px-8">
                <Bubble from="moshi">{copy.hello}</Bubble>
                {thread.map((m, i) => (
                  <Bubble key={i} from={m.from}>
                    {m.from === 'me' ? tr(`faq.items.${m.n}.question`) : tr(`faq.items.${m.n}.answer`)}
                  </Bubble>
                ))}
                {typing && (
                  <li data-bubble className="flex items-end gap-3" aria-label="Moshi is typing">
                    <Avatar />
                    <span className="flex gap-1.5 rounded-[22px] rounded-bl-[6px] bg-paper px-5 py-4">
                      {[0, 1, 2].map((k) => <span key={k} className="h-2 w-2 animate-bounce rounded-full bg-ink-3" style={{ animationDelay: `${k * 0.15}s` }} />)}
                    </span>
                  </li>
                )}
                {!typing && left.length === 0 && <Bubble from="moshi">{copy.done}</Bubble>}
              </ol>

              {/* The questions waiting to be asked */}
              <div className="px-5 py-5 md:px-8">
                <p className="mb-3 text-[0.88rem] font-semibold text-ink-2">{copy.pick}</p>
                <ul className="flex max-h-[148px] flex-wrap gap-2 overflow-y-auto" data-lenis-prevent>
                  {left.map((n) => (
                    <li key={n}>
                      <button
                        type="button"
                        disabled={typing}
                        onClick={() => ask(n)}
                        className="rounded-full bg-paper px-4 py-2.5 text-left text-[0.92rem] font-semibold text-ink transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-head hover:text-white disabled:opacity-50 dark:hover:text-[#0b1824]"
                      >
                        {tr(`faq.items.${n}.question`)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
