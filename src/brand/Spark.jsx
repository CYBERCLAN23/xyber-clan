import { useId } from 'react';
import { G } from './geometry';

/**
 * The spark from the XyberClan mark: a pill rising to the upper right at the logo's
 * own angle, solid at its head and fading to nothing at its tail.
 *
 * Used small, as the brand's punctuation: the full stop of every heading, and the
 * arrow of every button. `tone` is the head colour; "current" follows the text colour.
 * The cyan tone reads `--spark`, so a cyan field can switch it to its own ink.
 */
const W = G.spark.width;
const H = G.spark.height;
const ANGLE = -50; // degrees, as in the master lockup

export default function Spark({ tone = 'cyan', fade = 0, className = '', ...rest }) {
  const id = useId().replace(/:/g, '');
  const colour = tone === 'current' ? 'currentColor' : tone === 'cyan' ? 'var(--spark, var(--brand-cyan, #22C4D2))' : tone;
  return (
    <svg viewBox="-66 -70 132 140" className={className} aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <linearGradient id={`xc-spark-${id}`} x1={W / 2} y1="0" x2={-W / 2} y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor={colour} />
          <stop offset="1" stopColor={colour} stopOpacity={fade} />
        </linearGradient>
      </defs>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={H / 2} transform={`rotate(${ANGLE})`} fill={`url(#xc-spark-${id})`} />
    </svg>
  );
}

/**
 * A heading's full stop as the spark. Screen readers still hear the full stop.
 */
export function SparkStop() {
  return (
    <span className="xc-stop">
      <span className="sr-only">.</span>
      <Spark fade={0.22} className="xc-stop-mark" />
    </span>
  );
}

/** Text that ends in a single full stop, with the stop swapped for the spark. Anything else is returned as it is. */
export function withSparkStop(text) {
  if (typeof text !== 'string' || !/[^.]\.$/.test(text.trimEnd())) return text;
  const t = text.trimEnd();
  return (
    <>
      {t.slice(0, -1)}
      <SparkStop />
    </>
  );
}
