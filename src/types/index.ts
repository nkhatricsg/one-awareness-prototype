export type YantraShape =
  | 'square'
  | 'crescent'
  | 'triangleDown'
  | 'hexagram'
  | 'om'
  | 'thousandLotus';

export interface ChakraSound {
  /** Base oscillator frequency in Hz. */
  freq: number;
  /** Human-readable label shown under the player. */
  label: string;
}

export interface Chakra {
  id: number;
  sanskrit: string;
  english: string;
  colorHex: string;
  /** RGB triplet for fast canvas gradient composition. */
  rgb: [number, number, number];
  mantraDevanagari: string;
  mantraTranslit: string;
  location: string;
  element: string;
  theme: string;
  description: string;
  /** The non-dual pointer — the heart of each gate. */
  inquiry: string;
  petals: number;
  yantraShape: YantraShape;
  /** 0 (base of figure) → 1 (crown) position along the silhouette. */
  bodyFraction: number;
  sound: ChakraSound;
}

export type TabId = 'now' | 'gateway' | 'reflections' | 'you';
