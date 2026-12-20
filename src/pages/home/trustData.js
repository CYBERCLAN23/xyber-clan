// Partners shown in the "Trusted by" marquee, each with its real logo
// (taken from the partner's own site, or for UY1 the university's crest).
export const partners = [
  { name: 'Hult Prize', logo: '/images/partners/hult-prize.webp', url: 'https://www.hultprize.org' },
  { name: 'GEHMIT', logo: '/images/speakers/logo-gehmit.jpg', url: 'https://gehmit.org' },
  { name: 'Divlab', logo: '/images/divlab.jpg', url: 'https://divlabs-tech.com' },
  { name: 'UY1', logo: '/images/partners/uy1.webp', url: 'https://www.univ-yaounde1.cm' },
  { name: 'AllBot', logo: '/images/partners/allbot.webp', url: 'https://allbot.xyberclan.dev' },
  { name: 'NB Company', logo: '/images/partners/nb-dance-award.webp', url: 'https://nb-dance-award.vercel.app/' },
];

// translations.js has no `trust` block: these are the fallbacks (EN from the old file).
export const trustCopy = {
  en: {
    title: 'Trusted by',
    stat1: { value: '100%', label: 'Client Satisfaction' },
    stat2: { value: '24/7', label: 'Support Available' },
    stat3: { value: 'Fast', label: 'Delivery Time' },
    network: 'Our Network',
    transitionText: 'Trusted by industry leaders and innovators worldwide',
    visit: 'Visit',
  },
  fr: {
    title: 'Ils nous font confiance',
    stat1: { value: '100%', label: 'Satisfaction client' },
    stat2: { value: '24/7', label: 'Support disponible' },
    stat3: { value: 'Rapide', label: 'Délai de livraison' },
    network: 'Notre réseau',
    transitionText: "Reconnu par les leaders de l'industrie et les innovateurs du monde entier",
    visit: 'Visiter',
  },
};
