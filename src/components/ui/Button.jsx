import { useRef } from 'react';
import Link from './Link';
import Spark from '../../brand/Spark';
import { gsap, useGSAP, finePointer, reducedMotion } from '../../lib/motion';

/** The brand spark as a button's arrow: on hover it flies off to the upper right and a new one rises in behind it. */
export function SparkArrow({ className = '' }) {
  return (
    <span className={`relative -my-1 inline-flex h-[1.35em] w-[1.35em] overflow-hidden ${className}`} aria-hidden="true">
      <Spark tone="current" fade={0.15} className="absolute inset-0 h-full w-full transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-[110%] group-hover:-translate-y-[110%] group-focus-visible:translate-x-[110%] group-focus-visible:-translate-y-[110%]" />
      <Spark tone="current" fade={0.15} className="absolute inset-0 h-full w-full -translate-x-[110%] translate-y-[110%] transition-transform delay-75 duration-500 ease-[var(--ease-out)] group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0" />
    </span>
  );
}

/** Arrow that slides out and back in on hover. */
export function Arrow({ className = '' }) {
  return (
    <span className={`relative inline-flex h-[1em] w-[1em] overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" className="xc-arrow absolute inset-0 h-full w-full transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-[120%]">
        <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 16 16" className="xc-arrow absolute inset-0 h-full w-full -translate-x-[120%] transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-0">
        <path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const VARIANTS = {
  // The headline blue; deep navy floods in from the left on hover.
  primary: 'bg-head text-white dark:text-[#0b1824] [--fill:var(--navy)] hover:text-white',
  // On a cyan or blue field.
  onColor: 'bg-white/12 text-white [--fill:#ffffff] hover:text-[#0c1620]',
  // Quiet tone-step pill.
  secondary: 'bg-paper-2 text-ink [--fill:var(--paper-3)]',
  // Light pill for dark surfaces.
  light: 'bg-white text-[#12304f] [--fill:var(--brand-cyan)]',
};

const SIZES = {
  md: 'h-12 px-6 text-[0.98rem] gap-2.5',
  lg: 'h-14 px-7 text-[1.05rem] gap-3 md:h-16 md:px-8 md:text-[1.1rem]',
  sm: 'h-10 px-4.5 text-[0.92rem] gap-2',
};

/**
 * Pill button (the shape of the X's strokes). Magnetic on fine pointers.
 * Renders a <Link> when `to`/`href` is given, otherwise a <button>.
 */
export default function Button({ to, href, children, variant = 'primary', size = 'md', arrow = true, magnetic = true, className = '', ...rest }) {
  const wrap = useRef(null);
  const inner = useRef(null);

  useGSAP(() => {
    if (!magnetic || !finePointer() || reducedMotion()) return undefined;
    const el = wrap.current;
    const xTo = gsap.quickTo(inner.current, 'x', { duration: 0.6, ease: 'back.out(2)' });
    const yTo = gsap.quickTo(inner.current, 'y', { duration: 0.6, ease: 'back.out(2)' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.12);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.18);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, { scope: wrap });

  const cls = `group relative isolate inline-flex select-none items-center justify-center overflow-hidden rounded-full font-bold tracking-[-0.02em] active:scale-[0.97] whitespace-nowrap transition-colors duration-500 ease-[var(--ease-out)] ${VARIANTS[variant]} ${SIZES[size]}`;
  const content = (
    <>
      <span aria-hidden="true" className="absolute inset-0 -z-10 origin-left scale-x-0 rounded-full bg-[var(--fill)] transition-transform duration-[800ms] ease-[var(--ease-out)] group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <span className="relative">{children}</span>
      {arrow && <SparkArrow />}
    </>
  );

  const target = to ?? href;
  return (
    <span ref={wrap} className={`inline-flex ${className}`}>
      <span ref={inner} className="inline-flex">
        {target ? (
          <Link to={target} className={cls} data-snow-ledge {...rest}>{content}</Link>
        ) : (
          <button type="button" className={cls} data-snow-ledge {...rest}>{content}</button>
        )}
      </span>
    </span>
  );
}
