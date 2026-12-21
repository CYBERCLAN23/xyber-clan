import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Logo from '../../brand/Logo';
import Link from '../ui/Link';
import Button from '../ui/Button';
import { T, useT } from '../../lib/content';
import { useTheme } from '../../context/ThemeContext';
import { useLenis } from '../../lib/SmoothScroll';
import { gsap, useGSAP, ScrollTrigger, EASE, reducedMotion } from '../../lib/motion';
import { isHolidaySeason } from '../../utils/festive';
import { SOCIALS } from './SiteFooter';
import { RoundArrow } from '../../brand/kit';
import { House, Sparkles, LayoutGrid, Users, Route, CalendarDays, Handshake, Mail } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'about', to: '/#about' },
  { id: 'portfolio', to: '/portfolio' },
  { id: 'team', to: '/team' },
  { id: 'journey', to: '/journey' },
  { id: 'events', to: '/events' },
  { id: 'partners', to: '/partners' },
];
const MENU_ITEMS = [{ id: 'home', to: '/' }, ...NAV_ITEMS, { id: 'contact', to: '/#contact' }];

/** Language switch: EN / FR. */
export function LangSwitch({ className = '' }) {
  const { lang, setLanguage } = useT();
  return (
    <div role="group" aria-label="Language" className={`inline-flex h-9 items-center rounded-full bg-paper-2 p-1 text-[0.8rem] font-medium ${className}`}>
      {['en', 'fr'].map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLanguage(l)}
          aria-pressed={lang === l}
          className={`h-7 rounded-full px-3 uppercase tracking-[0.02em] transition-colors duration-300 ${lang === l ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Theme switch: the clan figure's head, half lit. */
export function ThemeSwitch({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useT();
  return (
    <button
      type="button"
      onClick={(e) => {
        document.documentElement.dataset.vt = 'theme';
        toggleTheme(e);
      }}
      aria-label={t.nav.toggleTheme}
      aria-pressed={isDark}
      className={`grid h-9 w-9 place-items-center rounded-full bg-paper-2 text-ink transition-colors hover:bg-paper-3 ${className}`}
    >
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] transition-transform duration-700 ease-[var(--ease-out)]" style={{ transform: isDark ? 'rotate(180deg)' : 'none' }} aria-hidden="true">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </button>
  );
}

/** Two pills that cross into the X of the logo when the menu opens. */
function MenuIcon({ open }) {
  const base = 'absolute left-1/2 top-1/2 rounded-full bg-current transition-all duration-500 ease-[var(--ease-out)]';
  return (
    <span className="relative block h-6 w-6" aria-hidden="true">
      <span className={base} style={{ width: 22, height: 2.5, transform: open ? 'translate(-50%,-50%) rotate(48deg)' : 'translate(-50%, -5px)' }} />
      <span className={base} style={{ width: open ? 14 : 22, height: open ? 4 : 2.5, transform: open ? 'translate(-75%,0%) rotate(-42deg)' : 'translate(-50%, 3px)' }} />
    </span>
  );
}

const MENU_COPY = {
  en: { open: 'Menu', close: 'Close', write: 'Write to us', call: 'Call us', follow: 'Follow the clan' },
  fr: { open: 'Menu', close: 'Fermer', write: 'Écrivez-nous', call: 'Appelez-nous', follow: 'Suivez le clan' },
};

/** One drawn icon per page, shown large beside the link under the pointer. */
const ICONS = { home: House, about: Sparkles, portfolio: LayoutGrid, team: Users, journey: Route, events: CalendarDays, partners: Handshake, contact: Mail };

/** A small diagonal arrow that nudges out on hover. */
function Arrow() {
  return (
    <svg aria-hidden="true" width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="opacity-50 transition-[transform,opacity] duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100">
      <path d="M2 9 9 2M3.5 2H9v5.5" />
    </svg>
  );
}

/** menuAtTop: on phones the menu pill sits top right (form pages keep the bottom for their own buttons). */
export default function SiteNav({ menuAtTop = false }) {
  const bar = useRef(null);
  const menu = useRef(null);
  const toggleBtn = useRef(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { pathname } = useLocation();
  const lenis = useLenis();
  const festive = isHolidaySeason();
  const { tr, lang } = useT();
  const copy = MENU_COPY[lang] || MENU_COPY.en;
  const email = tr('footer.cta.email') || 'contact@xyberclan.dev';
  const phones = String(tr('footer.cta.phone') || '').split('/').map((p) => p.trim()).filter(Boolean);
  // The link under the pointer (or keyboard focus); with none, the page you are on.
  const [peek, setPeek] = useState(null);
  const here = (MENU_ITEMS.find((m) => m.to === pathname) || MENU_ITEMS[0]).id;
  const shown = peek || here;

  // One menu per screen: phones get the bottom pill, large screens the top bar.
  // Either one ducks away while reading down and returns on the way up.
  const top = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  useGSAP(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        const hide = self.direction === 1 && y > 320;
        const d = reducedMotion() ? 0 : 0.6;
        gsap.to(bar.current, { yPercent: hide ? (menuAtTop ? -170 : 170) : 0, duration: d, ease: EASE.out, overwrite: 'auto' });
        gsap.to(top.current, { yPercent: hide ? -110 : 0, duration: d, ease: EASE.out, overwrite: 'auto' });
        setScrolled(y > 40);
      },
    });
    return () => st.kill();
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { if (open) { setPeek(null); setMounted(true); } }, [open]);

  // The page drops down like a curtain; on close it rises away, then leaves the DOM.
  // Layout effect: the drop starts before the first paint, so the open menu never flashes in place.
  useLayoutEffect(() => {
    const el = menu.current;
    if (!mounted || !el) return undefined;
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = 'hidden';
      gsap.set(bar.current, { yPercent: 0 });
      const ctx = gsap.context(() => {
        if (reducedMotion()) return;
        gsap.fromTo(el, { y: 0, yPercent: -100 }, { yPercent: 0, duration: 0.95, ease: EASE.inOut });
        gsap.fromTo('[data-menu-inner]', { yPercent: 40 }, { yPercent: 0, duration: 0.95, ease: EASE.inOut });
        gsap.fromTo('[data-menu-item]', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: EASE.out, stagger: 0.045, delay: 0.4 });
        gsap.fromTo('[data-menu-side]', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE.out, stagger: 0.07, delay: 0.55 });
      }, el);
      el.querySelector('a, button')?.focus({ preventScroll: true });
      const onKey = (e) => e.key === 'Escape' && setOpen(false);
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        // Stop where it is (never snap back to the open state); the next tween carries on from here.
        ctx.kill();
      };
    }
    const done = () => {
      setMounted(false);
      lenis?.start();
      document.documentElement.style.overflow = '';
      toggleBtn.current?.focus({ preventScroll: true });
    };
    if (reducedMotion()) { done(); return undefined; }
    const tl = gsap.timeline({ onComplete: done })
      .to(el.querySelectorAll('[data-menu-item]'), { yPercent: -110, duration: 0.45, ease: 'power2.in', stagger: 0.025 }, 0)
      .to(el.querySelectorAll('[data-menu-side]'), { autoAlpha: 0, y: -12, duration: 0.3, ease: 'power2.in' }, 0)
      .to(el, { yPercent: -100, duration: 0.8, ease: EASE.inOut }, 0.18);
    return () => tl.kill();
  }, [open, mounted, lenis]);

  const isActive = (to) => (to.startsWith('/#') ? false : pathname === to);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      {/* Large screens: a plain bar at the top; it stays, out of the way while reading down. */}
      <header
        ref={top}
        className={`fixed inset-x-0 top-0 z-[880] hidden transition-[background-color,box-shadow] duration-500 lg:block ${scrolled ? 'bg-paper shadow-[0_10px_30px_-22px_rgba(18,48,79,0.45)]' : 'bg-transparent'}`}
      >
        <div className={`shell flex items-center justify-between gap-8 transition-[height] duration-500 ${scrolled ? 'h-[84px]' : 'h-[104px]'}`}>
          <Link to="/" aria-label="XyberClan home" className="block">
            <Logo variant="lockup" festive={festive} title="XyberClan" className="h-auto w-[150px]" style={{ '--mark-ink': 'var(--ink)', '--mark-ring': 'var(--paper)' }} />
          </Link>
          <nav aria-label="Main" className="flex items-center gap-[clamp(20px,2.4vw,40px)]">
            <ul className="flex items-center gap-[clamp(18px,2.2vw,36px)]">
              {NAV_ITEMS.map((item) => {
                const on = isActive(item.to);
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      aria-current={on ? 'page' : undefined}
                      className="group relative block py-2 text-[1.02rem] font-semibold tracking-[-0.02em] text-ink"
                    >
                      <span aria-hidden="true" className={`absolute inset-x-0 -top-1 h-[2.5px] origin-left rounded-full bg-head transition-transform duration-500 ease-[var(--ease-out)] ${on ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                      <T k={`nav.${item.id}`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-2">
              <LangSwitch />
              <ThemeSwitch className="h-10 w-10" />
            </div>
            <Link to="/#contact" className="group inline-flex items-center gap-3 text-[1.02rem] font-semibold tracking-[-0.02em] text-ink">
              <T k="nav.contact" />
              <RoundArrow className="w-14" />
            </Link>
          </nav>
        </div>
      </header>
      <header
        ref={bar}
        className={`pointer-events-none fixed inset-x-0 z-[900] flex px-4 lg:hidden ${menuAtTop ? 'top-[max(8px,env(safe-area-inset-top))] justify-end' : 'bottom-[max(16px,env(safe-area-inset-bottom))] justify-center md:bottom-6'}`}
      >
        <nav
          aria-label="Menu"
          className="pointer-events-auto flex h-[58px] items-center gap-3 rounded-full bg-[color-mix(in_oklab,var(--paper)_66%,transparent)] py-1.5 pl-4 pr-1.5 text-ink shadow-[0_10px_40px_-14px_rgb(0_0_0/0.4)] ring-1 ring-[color-mix(in_oklab,var(--ink)_9%,transparent)] transition-colors duration-500 [backdrop-filter:blur(18px)_saturate(1.6)]"
        >
          <Link to="/" aria-label="XyberClan home" className="flex items-center pr-1">
            <Logo variant="symbol" festive={festive} decorative className="h-7 w-auto" />
          </Link>
          <button
            ref={toggleBtn}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="inline-flex h-11 items-center gap-2.5 rounded-full bg-ink pl-4 pr-3 text-paper transition-transform duration-300 ease-[var(--ease-spring)] active:scale-95"
          >
            <span className="text-[0.95rem] font-medium">{open ? copy.close : copy.open}</span>
            <MenuIcon open={open} />
          </button>
        </nav>
      </header>

      {mounted && (
        <div
          ref={menu}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label={copy.open}
          data-lenis-prevent
          className="fixed inset-0 z-[850] overflow-y-auto overscroll-contain bg-paper text-ink"
        >
          <div data-menu-inner className="shell flex min-h-full flex-col pb-[120px] pt-[clamp(32px,7svh,80px)]">
            <div className="grid flex-1 gap-y-14 lg:grid-cols-12 lg:items-center lg:gap-x-[var(--gap)]">
              <ul
                className="flex flex-col lg:col-span-5"
                onMouseLeave={() => setPeek(null)}
              >
                {MENU_ITEMS.map((item) => {
                  const lit = shown === item.id;
                  return (
                    <li key={item.id} className="overflow-hidden">
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        onMouseEnter={() => setPeek(item.id)}
                        onFocus={() => setPeek(item.id)}
                        data-menu-item
                        aria-current={isActive(item.to) ? 'page' : undefined}
                        className={`inline-flex items-baseline gap-4 py-[0.04em] font-[family-name:var(--font-display)] text-[clamp(2.3rem,min(5.4vw,7.2svh),5rem)] font-extrabold leading-[1.08] tracking-[-0.045em] outline-none transition-[color,opacity,transform] lg:leading-[1.04] duration-500 ease-[var(--ease-out)] ${
                          lit ? 'translate-x-3 text-blue' : 'text-ink'
                        } ${peek && !lit ? 'opacity-25' : 'opacity-100'}`}
                      >
                        <T k={`nav.${item.id}`} />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* The page under the pointer, as one large drawn icon: it draws itself in, the last one fades out. */}
              <div data-menu-side aria-hidden="true" className="relative hidden aspect-[4/5] w-full max-w-[340px] justify-self-center overflow-hidden rounded-[28px] bg-paper-2 lg:col-span-3 lg:col-start-6 lg:block">
                {MENU_ITEMS.map((item) => {
                  const Icon = ICONS[item.id];
                  const lit = shown === item.id;
                  return (
                    <Icon
                      key={item.id}
                      strokeWidth={0.7}
                      className={`absolute left-1/2 top-1/2 h-[56%] w-[56%] -translate-x-1/2 -translate-y-1/2 text-accent [&_*]:[stroke-dasharray:120] [&_*]:transition-[stroke-dashoffset] [&_*]:ease-[var(--ease-out)] transition-[opacity,scale,rotate] ease-[var(--ease-out)] ${
                        lit
                          ? 'scale-100 rotate-0 opacity-100 duration-700 [&_*]:[stroke-dashoffset:0] [&_*]:duration-[1100ms]'
                          : 'scale-[0.82] -rotate-6 opacity-0 duration-300 [&_*]:[stroke-dashoffset:120] [&_*]:duration-300'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex flex-col gap-9 lg:col-span-3 lg:col-start-10">
                <div data-menu-side>
                  <Button to="/start-project" size="lg" onClick={() => setOpen(false)}>
                    <T k="nav.getStarted" />
                  </Button>
                </div>
                <div data-menu-side className="flex flex-col gap-1.5">
                  <p className="t-small text-ink-3">{copy.write}</p>
                  <a href={`mailto:${email}`} className="group inline-flex w-fit items-center gap-2 text-[1.3rem] font-medium tracking-[-0.01em] transition-colors hover:text-accent">
                    {email}
                    <Arrow />
                  </a>
                </div>
                {phones.length > 0 && (
                  <div data-menu-side className="flex flex-col gap-1">
                    <p className="t-small text-ink-3">{copy.call}</p>
                    {phones.map((p) => (
                      <a key={p} href={`tel:${p.replace(/\s/g, '')}`} className="w-fit text-[1.05rem] tabular-nums transition-colors hover:text-accent">{p}</a>
                    ))}
                  </div>
                )}
                <div data-menu-side className="flex flex-col gap-2">
                  <p className="t-small text-ink-3">{copy.follow}</p>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                    {SOCIALS.map((s) => (
                      <li key={s.label}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 text-[1rem] text-ink-2 transition-colors hover:text-ink">
                          {s.label}
                          <Arrow />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div data-menu-side className="flex items-center gap-2">
                  <LangSwitch />
                  <ThemeSwitch />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
