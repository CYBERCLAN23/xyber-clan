import { useEffect, useRef, useState } from 'react';
import Logo from '../../brand/Logo';
import Link from '../ui/Link';
import Button from '../ui/Button';
import { T, useT } from '../../lib/content';
import { useCMS } from '../../context/CMSContext';
import { useBrandMotion } from '../../brand/kit';
import { gsap, useGSAP, reducedMotion } from '../../lib/motion';
import { isHolidaySeason } from '../../utils/festive';
import { Facebook, Github, Linkedin, MessageCircle, Music, Twitter, Youtube } from 'lucide-react';

const ICON = { LinkedIn: Linkedin, GitHub: Github, X: Twitter, Facebook, YouTube: Youtube, TikTok: Music, WhatsApp: MessageCircle };

export const SOCIALS = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/xyberclan/' },
  { label: 'GitHub', url: 'https://github.com/CYBERCLAN237' },
  { label: 'X', url: 'https://x.com/XyberC60820' },
  { label: 'Facebook', url: 'https://web.facebook.com/profile.php?id=61581514840888' },
  { label: 'YouTube', url: 'https://www.youtube.com/@xyberclan' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@xyberclan?_r=1&_t=ZM-92Y1vL3Qv7Y' },
  { label: 'WhatsApp', url: 'https://whatsapp.com/channel/0029VbBLsii2P59lAGA3wO1O' },
];

const COPY = {
  en: {
    about: 'XyberClan is a digital agency from Cameroon. Engineers and designers who build websites, apps and security for ambitious businesses, since 2022.',
    title: 'Tell us about your project',
    lead: 'Share what you have in mind. We reply quickly, get to know you a little, and tell you honestly how we can help.',
    follow: 'Follow us',
    reach: 'Reach us',
  },
  fr: {
    about: 'XyberClan est une agence digitale camerounaise. Des ingénieurs et designers qui créent sites, applications et sécurité pour les entreprises ambitieuses, depuis 2022.',
    title: 'Parlez-nous de votre projet',
    lead: 'Dites-nous ce que vous avez en tête. Nous répondons vite, apprenons à vous connaître, et vous disons franchement comment nous pouvons aider.',
    follow: 'Suivez-nous',
    reach: 'Nous joindre',
  },
};

const GREET = {
  en: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
  fr: ['Bonne nuit', 'Bonjour', 'Bon après-midi', 'Bonsoir'],
};

/** The time in Cameroon right now, and a sun or a moon to match. */
function CameroonClock({ lang }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);
  const fmt = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Douala' });
  const hour = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Douala' }).format(now);
  const part = hour < 5 ? 0 : hour < 12 ? 1 : hour < 18 ? 2 : hour < 22 ? 3 : 0;
  const day = hour >= 6 && hour < 19;
  const g = (GREET[lang] || GREET.en)[part];
  return (
    <div className="flex items-center gap-4 rounded-[var(--r-card)] bg-white/8 p-4 pr-6">
      <span aria-hidden="true" className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${day ? 'bg-[#ffd34d]' : 'bg-white/15'}`}>
        {day ? (
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#0b1824]"><circle cx="12" cy="12" r="4.5" fill="currentColor" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M12 2.5v2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />)}</svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-cyan"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="currentColor" /></svg>
        )}
      </span>
      <p className="text-[0.98rem] leading-snug text-white/85">
        <span className="block font-bold text-white">{g} {lang === 'fr' ? 'du Cameroun' : 'from Cameroon'}</span>
        {lang === 'fr' ? 'Il est ' : 'It’s '}<span className="tabular font-bold text-cyan">{fmt.format(now)}</span>{lang === 'fr' ? ' chez nous.' : ' here.'}
      </p>
    </div>
  );
}

/** A desk drawn in one line: the laptop with code on it, and a mug still steaming. */
function Desk({ className = '' }) {
  const paths = [
    'M40 170 V100 a10 10 0 0 1 10-10 h110 a10 10 0 0 1 10 10 V170',
    'M22 170 h166 l-12 16 H34 Z',
    'M88 118 l-14 12 14 12',
    'M122 118 l14 12 -14 12',
    'M110 114 l-8 32',
    'M196 150 v40 a12 12 0 0 0 12 12 h14 a12 12 0 0 0 12-12 v-40 Z',
    'M234 160 c14 0 14 22 0 22',
    'M212 138 c-10-12 10-18 0-32 c-7-10 7-16 2-26',
    'M226 140 c-6-8 6-12 0-20',
  ];
  return (
    <svg viewBox="0 0 260 220" aria-hidden="true" className={`overflow-visible text-cyan ${className}`}>
      {paths.map((d) => <path key={d} data-draw d={d} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

/**
 * The footer: on the pale ground, who we are, where to follow and reach us, and the pages;
 * beside it a deep navy column that asks about your project.
 * `compact` is kept for older callers; the invitation shows on every page.
 */
export default function SiteFooter({ compact = false }) {
  const { t, tr, lang } = useT();
  const { isEditing } = useCMS();
  const root = useRef(null);
  const copy = COPY[lang] || COPY.en;
  const nav = t.footer.columns.nav;
  const email = tr('footer.cta.email') || 'contact@xyberclan.dev';
  const phones = String(tr('footer.cta.phone') || '').split('/').map((p) => p.trim()).filter(Boolean);
  useBrandMotion(root, [lang]);

  useGSAP(() => {
    if (isEditing || reducedMotion()) return;
    const band = root.current.querySelector('[data-sign]');
    gsap.timeline({ scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } })
      .from(band.querySelector('[data-name]'), { yPercent: 35, ease: 'none' }, 0)
      .from(band.querySelector('[data-moshi]'), { yPercent: 70, ease: 'none' }, 0.2);
  }, { scope: root, dependencies: [isEditing] });

  const small = 'text-[0.95rem] font-semibold text-ink-2';

  return (
    <footer ref={root} className="relative isolate bg-paper text-ink lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(380px,34%)]">
      {/* Who we are, and the way around */}
      <div className="flex flex-col gap-16 px-[var(--margin)] pb-8 pt-[clamp(72px,8vw,130px)] lg:pl-[max(var(--margin),calc((100vw-1760px)/2+var(--margin)))] lg:pr-[clamp(32px,4vw,80px)]">
        <div className="grid gap-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-[var(--gap)]">
          <div className="flex flex-col gap-10">
            <div>
              <Link to="/" aria-label="XyberClan home" className="inline-block">
                <Logo variant="lockup" festive={isHolidaySeason()} title="XyberClan" className="h-auto w-[clamp(170px,15vw,220px)]" style={{ '--mark-ink': 'var(--ink)', '--mark-ring': 'var(--paper)' }} />
              </Link>
              <T k="footer.about" fb={copy.about} as="p" className="t-body mt-6 max-w-[42ch] text-ink" />
            </div>

            <div>
              <p className={small}>{copy.follow}</p>
              <ul className="mt-4 grid max-w-[26rem] grid-cols-2 gap-x-6 gap-y-3" aria-label="Social">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 text-[1.02rem] font-medium text-ink transition-colors hover:text-head">
                      <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-[10px] bg-ink text-paper transition-[background-color,transform] duration-500 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:bg-head">
                        {(() => { const I = ICON[s.label]; return I ? <I size={18} strokeWidth={2.2} /> : null; })()}
                      </span>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className={small}>{copy.reach}</p>
              <a href={`mailto:${email}`} className="mt-3 block break-all text-[1.15rem] font-bold tracking-[-0.02em] text-ink underline decoration-head decoration-2 underline-offset-[6px] transition-colors hover:text-head">
                <T k="footer.cta.email" />
              </a>
              <div className="mt-2 flex flex-col gap-1">
                {(isEditing ? [null] : phones).map((p, i) =>
                  p === null ? (
                    <T key="edit" k="footer.cta.phone" as="span" className="text-[1.05rem] font-semibold" />
                  ) : (
                    <a key={i} href={`tel:${p.replace(/[^+\d]/g, '')}`} className="tabular text-[1.05rem] font-semibold text-ink-2 transition-colors hover:text-head">{p}</a>
                  ),
                )}
              </div>
            </div>
          </div>

          <nav aria-label={nav.title} className="md:self-end">
            <ul className="flex flex-col gap-4">
              {nav.items.map((item, idx) => (
                <li key={idx}>
                  <Link to={item.url} className="group relative inline-block text-[clamp(1.15rem,1.4vw,1.35rem)] font-bold tracking-[-0.025em] text-ink transition-colors duration-300 hover:text-head">
                    <T k={`footer.columns.nav.items.${idx}.label`} />
                    <span aria-hidden="true" className="absolute -bottom-1 left-0 h-[2.5px] w-full origin-left scale-x-0 rounded-full bg-head transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-3 text-[0.92rem] text-ink-2 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} XyberClan. {lang === 'fr' ? 'Conçu au Cameroun.' : 'Engineered in Cameroon.'}</p>
          <p className="flex items-center gap-3">
            <Link to="/privacy" className="underline underline-offset-4 hover:text-head"><T k="footer.bottomLinks.privacy" className="inline-block lowercase first-letter:uppercase" /></Link>
            <span aria-hidden="true" className="text-ink-3">/</span>
            <Link to="/terms" className="underline underline-offset-4 hover:text-head"><T k="footer.bottomLinks.terms" className="inline-block lowercase first-letter:uppercase" /></Link>
          </p>
        </div>
      </div>

      {/* The invitation */}
      <div className="relative flex flex-col justify-between gap-14 overflow-hidden bg-navy px-[var(--margin)] pb-12 pt-[clamp(72px,8vw,130px)] text-white lg:px-[clamp(40px,4.4vw,88px)]">
        <div>
          <h2 className="max-w-[12ch] text-[clamp(2.2rem,3.2vw,3.4rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-cyan">
            <T k="footer.inviteTitle" fb={copy.title} />
          </h2>
          <T k="footer.inviteLead" fb={copy.lead} as="p" className="t-body mt-6 max-w-[34ch] text-white/85" />
          <div className="mt-9">
            <Button to="/start-project" variant="light" size="lg">{t.cta.primaryButton}</Button>
          </div>
          <div className="mt-10"><CameroonClock lang={lang} /></div>
        </div>
        <Desk className="ml-auto w-[min(70%,260px)]" />
      </div>

      {/* The name returns, full width, and Moshi climbs up behind it to wave goodbye. */}
      <div data-sign className="relative overflow-hidden px-[var(--margin)] pt-[clamp(40px,6vw,90px)] lg:col-span-2">

        <div data-name className="relative z-[1] mx-auto max-w-[1100px] bg-paper">
          {/* Moshi climbs up from behind the last letter to wave goodbye */}
          <span aria-hidden="true" className="pointer-events-none absolute bottom-[45%] right-[-1%] block aspect-[533/430] w-[17%] overflow-hidden">
            <img data-moshi src="/images/hero/mascot-640.webp" alt="" loading="lazy" className="absolute left-0 top-0 w-full" />
          </span>
          <Logo variant="lockup" festive={isHolidaySeason()} decorative className="relative h-auto w-full overflow-visible" style={{ '--mark-ink': 'var(--ink)', '--mark-ring': 'var(--paper)' }} />
        </div>
      </div>
    </footer>
  );
}
