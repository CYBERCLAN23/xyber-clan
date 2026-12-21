// Values the old Journey page hardcoded in its markup. The milestones themselves
// live in translations.js (journey.events) and stay there, in the same order,
// because their CMS keys are index based: `${lang}.journeyPage.event${idx}.*`.

/** Hero stat: the year the clan started. */
export const INCEPTION_YEAR = '2023';

/** Crop used when a milestone has no objectPosition (old desktop default). */
export const DEFAULT_OBJECT_POSITION = 'center center';

/** Where the closing call to action leads. */
export const CTA_ROUTE = '/start-project';

/** First four-digit year found in a date label ("July 10, 2026" -> "2026"). */
export const yearOf = (date) => (String(date || '').match(/\d{4}/) || [])[0] || '';

const MONTHS = [
  ['jan', 'janv'], ['feb', 'févr', 'fevr'], ['mar', 'mars'], ['apr', 'avr'], ['may', 'mai'], ['jun', 'juin'],
  ['jul', 'juil'], ['aug', 'août', 'aout'], ['sep', 'sept'], ['oct'], ['nov'], ['dec', 'déc'],
];

/**
 * A sortable number from a date label in either language ("July 10, 2026", "10 Juillet 2026",
 * "Summer 2026", "Été 2026"). Unknown months sort at the end of their year.
 */
export function dateKey(label) {
  const text = String(label || '').toLowerCase();
  const year = Number(yearOf(text)) || 0;
  let month = 12;
  if (/summer|été|ete\b/.test(text)) month = 6.5;
  else {
    const words = text.match(/\p{L}+/gu) || [];
    const found = MONTHS.findIndex((names) => words.some((w) => names.some((n) => w.startsWith(n))));
    if (found >= 0) month = found;
  }
  const day = Number((text.match(/\b(\d{1,2})\b/) || [])[1]) || 0;
  return year * 1000 + month * 40 + day;
}
