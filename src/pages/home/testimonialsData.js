// Testimonials (moved unchanged from the old components/Testimonials.jsx).
// Quote, author, role and company come from translations (testimonials.list.N.*);
// the avatar photos only lived here.
export const testimonials = [
  { quote: 'Concept to launched product in record time. XyberClan delivered exactly what we needed.', author: 'Paul Smith', role: 'Software Tester', company: 'Monaco', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&h=150&auto=format&fit=crop' },
  { quote: 'Their attention to UX detail is unmatched. Our conversion rate jumped 40% after the redesign.', author: 'Tim Williams', role: 'Business Owner', company: 'Proline', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&h=150&auto=format&fit=crop' },
  { quote: "The security audit they performed found critical vulnerabilities we didn't know existed. Outstanding work.", author: 'Katie Adams', role: 'Entrepreneur', company: 'Delaware', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&h=150&auto=format&fit=crop' },
  { quote: 'From design to deploy in two weeks. Responsive, fast, and exactly on brand. Highly recommend.', author: 'Alex Schiller', role: 'Senior Engineer', company: 'Luminous', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&h=150&auto=format&fit=crop' },
];

// Control labels (screen readers and tooltips), and the giant word and tags drawn behind the card.
export const testimonialsCopy = {
  en: { prev: 'Previous testimonial', next: 'Next testimonial', pause: 'Pause testimonials', play: 'Play testimonials', show: 'Show testimonial', of: 'of', carousel: 'carousel', slide: 'slide', stars: 'Rated 5 out of 5', word: ['rev', 'iew'], tags: ['#review', '#testimonial'], sticker: 'happy clients • 5 stars • ' },
  fr: { prev: 'Témoignage précédent', next: 'Témoignage suivant', pause: 'Mettre en pause', play: 'Lire les témoignages', show: 'Afficher le témoignage', of: 'sur', carousel: 'carrousel', slide: 'diapositive', stars: 'Noté 5 sur 5', word: ['av', 'is'], tags: ['#avis', '#témoignage'], sticker: 'clients ravis • 5 étoiles • ' },
};
