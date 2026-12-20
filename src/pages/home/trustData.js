// Partners shown in the "Trusted by" marquee, each with its real logo
// (taken from the partner's own site, or for UY1 the university's crest).
export const partners = [
  { name: 'Hult Prize', logo: '/images/partners/hult-prize.webp', url: 'https://www.hultprize.org', year: 2026, story: 'hult',
    role: { en: 'We are the technical sponsor of Hult Prize UY1', fr: 'Nous sommes sponsor technique du Hult Prize UY1' } },
  { name: 'GEHMIT', logo: '/images/speakers/logo-gehmit.jpg', url: 'https://gehmit.org', year: 2026, story: 'gehmit',
    role: { en: 'PAEI event partner, and sponsor of Cloud to Cloud Security', fr: 'Partenaire de l’événement PAEI et sponsor de Cloud to Cloud Security' } },
  { name: 'AWS · UY1', mark: 'AWS', tone: '#ff9900', url: null, year: 2026, story: 'cloud',
    role: { en: 'Co-organised Cloud to Cloud Security with us', fr: 'Co-organisateur de Cloud to Cloud Security avec nous' } },
  { name: 'ENSPY', mark: 'ENSPY', tone: '#1e3762', url: null, year: 2026, story: 'cloud',
    role: { en: 'Co-organised Cloud to Cloud Security, hosted at Polytechnique', fr: 'Co-organisateur de Cloud to Cloud Security, accueilli à Polytechnique' } },
  { name: 'AWS', mark: 'aws', tone: '#232f3e', url: 'https://aws.amazon.com', year: 2026, story: 'cloud',
    role: { en: 'Cloud partner', fr: 'Partenaire cloud' } },
  { name: 'Club GI', mark: 'GI', tone: '#1f7db3', url: null, year: 2026,
    role: { en: 'Student club partner', fr: 'Club étudiant partenaire' } },
  { name: 'ICT4D Community', mark: 'ICT4D', tone: '#2bb673', url: null, year: 2026,
    role: { en: 'Community partner', fr: 'Communauté partenaire' } },
  { name: 'Divlab', logo: '/images/divlab.jpg', url: 'https://divlabs-tech.com', year: 2026, story: 'divlabs',
    role: { en: 'Co-hosted our first webinar', fr: 'Co-organisateur de notre premier webinaire' } },
  { name: 'UY1', logo: '/images/partners/uy1.webp', url: 'https://www.univ-yaounde1.cm', year: 2023,
    role: { en: 'The university where XyberClan started', fr: 'L’université où XyberClan est né' } },
  { name: 'AllBot', logo: '/images/partners/allbot.webp', url: 'https://allbot.xyberclan.dev', year: 2025,
    role: { en: 'AI chatbot platform we built and run', fr: 'Plateforme de chatbot IA que nous avons construite' } },
  { name: 'NB Company', logo: '/images/partners/nb-dance-award.webp', url: 'https://nb-dance-award.vercel.app/', year: 2025,
    role: { en: 'Client: voting and tickets for the NB Dance Awards', fr: 'Client : votes et billets des NB Dance Awards' } },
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
