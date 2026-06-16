import type { Chakra } from '@/types';

/**
 * The seven gates. Each is both a felt energetic center and a doorway
 * back to the awareness it appears within. Content preserved from the
 * original prototype to keep the non-dual voice intact.
 */
export const CHAKRAS: Chakra[] = [
  {
    id: 1,
    sanskrit: 'Muladhara',
    english: 'Root Chakra',
    colorHex: '#c1352b',
    rgb: [193, 53, 43],
    mantraDevanagari: 'लं',
    mantraTranslit: 'LAM',
    location: 'Base of spine',
    element: 'Earth',
    theme: 'Grounding · Belonging',
    description:
      'Here, awareness appears to settle into form — the felt sense of having a body, a place, a ground beneath you.',
    inquiry:
      "This feeling of ground, of being 'here' — is it something you are standing on, or is it appearing within the very awareness that you are?",
    petals: 4,
    yantraShape: 'square',
    bodyFraction: 0.08,
    sound: { freq: 194.18, label: 'C³ · 396 Hz field (LAM)' },
  },
  {
    id: 2,
    sanskrit: 'Svadhisthana',
    english: 'Sacral Chakra',
    colorHex: '#e07a2c',
    rgb: [224, 122, 44],
    mantraDevanagari: 'वं',
    mantraTranslit: 'VAM',
    location: 'Lower abdomen',
    element: 'Water',
    theme: 'Creativity · Flow',
    description:
      'A current of feeling and desire, rising and falling like water — pleasure, longing, creative urge, all moving through.',
    inquiry:
      'Desire arises, moves, and passes — like a wave. What is the ocean in which these waves of feeling rise and fall?',
    petals: 6,
    yantraShape: 'crescent',
    bodyFraction: 0.22,
    sound: { freq: 218, label: '417 Hz field (VAM)' },
  },
  {
    id: 3,
    sanskrit: 'Manipura',
    english: 'Solar Plexus Chakra',
    colorHex: '#e8c023',
    rgb: [232, 192, 35],
    mantraDevanagari: 'रं',
    mantraTranslit: 'RAM',
    location: 'Navel',
    element: 'Fire',
    theme: 'Will · Confidence',
    description:
      'A warmth of fire at the center — the sense of being someone who acts, decides, and burns toward what it wants.',
    inquiry:
      "The one who 'decides' — can it be found anywhere other than as a thought, appearing and passing, lit up by the same awareness as everything else?",
    petals: 10,
    yantraShape: 'triangleDown',
    bodyFraction: 0.38,
    sound: { freq: 264, label: '528 Hz field (RAM)' },
  },
  {
    id: 4,
    sanskrit: 'Anahata',
    english: 'Heart Chakra',
    colorHex: '#3fae6b',
    rgb: [63, 174, 107],
    mantraDevanagari: 'यं',
    mantraTranslit: 'YAM',
    location: 'Center of chest',
    element: 'Air',
    theme: 'Love · Connection',
    description:
      'An opening, a softness — the sense of connection to others, of love given and received across some apparent distance.',
    inquiry:
      "If there is, in truth, only one awareness appearing as both 'self' and 'other' — what is love, when there is no longer anyone separate left to love?",
    petals: 12,
    yantraShape: 'hexagram',
    bodyFraction: 0.53,
    sound: { freq: 319.5, label: '639 Hz field (YAM)' },
  },
  {
    id: 5,
    sanskrit: 'Vishuddha',
    english: 'Throat Chakra',
    colorHex: '#3aa0d6',
    rgb: [58, 160, 214],
    mantraDevanagari: 'हं',
    mantraTranslit: 'HAM',
    location: 'Throat',
    element: 'Ether / Space',
    theme: 'Expression · Truth',
    description:
      'The space through which truth wants to move into form — words, sound, expression rising from silence and returning to it.',
    inquiry:
      'Before a word is spoken, there is silence. After it fades, there is silence. What is it that silence — and is it ever actually disturbed?',
    petals: 16,
    yantraShape: 'triangleDown',
    bodyFraction: 0.67,
    sound: { freq: 370.5, label: '741 Hz field (HAM)' },
  },
  {
    id: 6,
    sanskrit: 'Ajna',
    english: 'Third Eye Chakra',
    colorHex: '#5a5ce0',
    rgb: [90, 92, 224],
    mantraDevanagari: 'ॐ',
    mantraTranslit: 'OM',
    location: 'Between the eyebrows',
    element: 'Light / Mind',
    theme: 'Insight · Seeing',
    description:
      "The subtle sense of an inner 'seer' — the one who watches thought, perceives patterns, intuits what is not yet visible.",
    inquiry:
      'Can you find the one who is looking — or is there only looking, happening by itself, with no looker standing behind it?',
    petals: 2,
    yantraShape: 'om',
    bodyFraction: 0.82,
    sound: { freq: 426, label: '852 Hz field (OM)' },
  },
  {
    id: 7,
    sanskrit: 'Sahasrara',
    english: 'Crown Chakra',
    colorHex: '#cdb6f2',
    rgb: [205, 182, 242],
    mantraDevanagari: 'सोऽहम्',
    mantraTranslit: 'Silence / OM',
    location: 'Crown of the head',
    element: 'Pure Consciousness',
    theme: 'Unity · Beyond Form',
    description:
      'Not a place to reach, but the recognition that everything — every chakra, every body, every world — has only ever appeared within this.',
    inquiry:
      "You don't have to travel up through six gates to arrive here. This is what is reading these words right now — wide open, already complete.",
    petals: 1000,
    yantraShape: 'thousandLotus',
    bodyFraction: 0.97,
    sound: { freq: 481.5, label: '963 Hz field · resting in silence' },
  },
];

export const DAILY_INVITATIONS: string[] = [
  'Before you do anything else today — notice that you already are. Awareness doesn’t wait for the day to begin; it is what the day appears within.',
  'Whatever arises today — a worry, a joy, a passing mood — ask gently: is this happening TO awareness, or simply IN it?',
  'You don’t have to find stillness. Underneath the busyness, it has never moved.',
  'Notice the space in which this very moment is appearing. That space has never been crowded, never been rushed.',
  'Today, when you meet another person, see if you can sense the one awareness looking out from behind both pairs of eyes.',
  'There is nothing to fix about this moment. See if it’s possible to simply let it be exactly as it is, just for a breath.',
  'The thinker of your thoughts and the awareness in which they appear — are they really two different things?',
];

export const DEFAULT_ACCENT = {
  hex: '#cdb6f2',
  glow: 'rgba(205, 182, 242, 0.45)',
} as const;
