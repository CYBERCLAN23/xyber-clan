import Logo from '../../brand/Logo';
import { Stamp, Postmark } from '../../pages/home/Trust';

/*
 * The card a form writes as it is filled in. Three looks, one per form:
 *   brief  — a project brief with a date band and a tear line (start a project)
 *   member — a XyberClan member card with the visitor's name, role and skills (join)
 *   letter — a letter of intent with a postage stamp (partners and sponsors)
 * On send it is stamped.
 *
 * Props: { variant, kicker, title, placeholder, chips: [{ text, strong }], rows: [{ label, value }],
 *          from, stamp, stamped, empty, lang }
 */

function Rows({ rows, dark }) {
  return (
    <dl className="grid gap-3.5">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className={`text-[0.8rem] font-semibold ${dark ? 'text-white/55' : 'text-ink-3'}`}>{r.label}</dt>
          <dd className={`mt-0.5 line-clamp-3 whitespace-pre-line text-[1rem] font-semibold leading-snug ${dark ? 'text-white' : 'text-ink'}`}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function RubberStamp({ text, show, dark, at = 'right-5 top-5' }) {
  return (
    <span
      aria-hidden={!show}
      className={`pointer-events-none absolute ${at} z-10 rotate-[-10deg] rounded-[10px] border-[3px] px-3 py-1 text-[0.85rem] font-extrabold uppercase tracking-[0.08em] transition-[opacity,transform] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] ${
        dark ? 'border-cyan text-cyan' : 'border-head text-head'
      } ${show ? 'scale-100 opacity-100' : 'scale-[1.8] opacity-0'}`}
    >
      {text}
    </span>
  );
}

const today = (lang) => new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function FlowCard({ variant = 'brief', kicker, title, placeholder, chips = [], rows = [], from, stamp, stamped = false, empty, lang = 'en' }) {
  const filled = rows.filter((r) => r.value);

  if (variant === 'member') {
    return (
      <article data-flow-card className="relative isolate overflow-hidden rounded-[26px] bg-[#0f2847] p-7 text-white shadow-[0_40px_80px_-50px_rgba(15,40,71,0.9)] xl:p-8">
        <span aria-hidden="true" className="absolute -right-16 -top-20 -z-10 h-56 w-56 rounded-full bg-head/40" />
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2.5">
            <Logo variant="symbol" decorative className="w-9" style={{ '--mark-ink': '#ffffff', '--mark-ring': '#0f2847' }} />
            <span className="text-[1rem] font-extrabold tracking-[-0.02em]">XyberClan</span>
          </span>
          <span className="text-[0.8rem] font-semibold text-white/60">{kicker}</span>
        </div>
        <p className={`mt-10 max-w-[14ch] text-[clamp(1.9rem,2.6vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.045em] ${title ? 'text-white' : 'text-white/35'}`}>
          {title || placeholder}
        </p>
        {chips.length > 0 && (
          <ul className="mt-5 flex max-w-[80%] flex-wrap gap-1.5">
            {chips.map((c) => (
              <li key={c.text} className={`rounded-full px-3 py-1 text-[0.85rem] font-bold ${c.strong ? 'bg-cyan text-[#0b1824]' : 'bg-white/12 text-white'}`}>{c.text}</li>
            ))}
          </ul>
        )}
        <div className="relative mt-8 min-h-[9rem] pr-[38%]">
          {filled.length ? <Rows rows={filled} dark /> : <p className="text-[0.95rem] leading-snug text-white/55">{empty}</p>}
          <img src="/portfolio/xyro.webp" alt="" width="880" height="900" className="absolute -bottom-10 -right-4 w-[44%] max-w-[180px]" />
        </div>
        <p className="mt-6 flex items-center justify-between text-[0.8rem] font-semibold text-white/55">
          <span>{today(lang)}</span>
          <span className="tabular">XC-{new Date().getFullYear()}</span>
        </p>
        <RubberStamp text={stamp} show={stamped} dark at="right-6 top-[5.5rem]" />
      </article>
    );
  }

  if (variant === 'letter') {
    return (
      <article data-flow-card className="relative overflow-hidden rounded-[26px] bg-paper-2 p-7 shadow-[0_40px_80px_-56px_rgba(18,48,79,0.7)] xl:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[0.85rem] font-semibold text-ink-3">{kicker}</p>
            <p className={`mt-2 max-w-[16ch] text-[clamp(1.5rem,2vw,1.9rem)] font-extrabold leading-[1.08] tracking-[-0.04em] ${title ? 'text-head' : 'text-ink-3'}`}>{title || placeholder}</p>
          </div>
          <Stamp mark="XC" />
        </div>
        {stamped && <Postmark id="flow-postmark" />}
        <div className="mt-7 border-t-2 border-dashed border-paper-3 pt-6">
          {filled.length ? <Rows rows={filled} /> : <p className="text-[0.95rem] leading-snug text-ink-2">{empty}</p>}
        </div>
        {from && <p className="mt-8 text-[0.95rem] font-semibold text-ink-2">— {from}</p>}
      </article>
    );
  }

  // brief
  return (
    <article data-flow-card className="relative overflow-hidden rounded-[26px] bg-paper-2 shadow-[0_40px_80px_-56px_rgba(18,48,79,0.7)]">
      <header className="bg-head px-7 pb-6 pt-6 text-white xl:px-8 dark:text-[#0b1824]">
        <p className="flex items-center justify-between gap-3 text-[0.85rem] font-semibold opacity-80">
          <span>{kicker}</span>
          <span>{today(lang)}</span>
        </p>
        <p className={`mt-3 max-w-[16ch] text-[clamp(1.6rem,2.2vw,2.1rem)] font-extrabold leading-[1.05] tracking-[-0.04em] ${title ? '' : 'opacity-50'}`}>{title || placeholder}</p>
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {chips.map((c) => <li key={c.text} className="rounded-full bg-white/15 px-3 py-1 text-[0.85rem] font-bold">{c.text}</li>)}
          </ul>
        )}
      </header>
      <div aria-hidden="true" className="relative h-0">
        <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-paper" />
        <span className="absolute -right-4 -top-4 h-8 w-8 rounded-full bg-paper" />
      </div>
      <div className="relative px-7 pb-8 pt-7 xl:px-8">
        {filled.length ? <Rows rows={filled} /> : <p className="text-[0.95rem] leading-snug text-ink-2">{empty}</p>}
        <RubberStamp text={stamp} show={stamped} />
      </div>
    </article>
  );
}
