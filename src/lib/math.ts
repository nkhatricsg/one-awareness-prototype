/** Linear interpolation. */
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Cubic ease-out. */
export const easeOut = (x: number): number => 1 - Math.pow(1 - x, 3);

export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

/** Hex → rgba() string with the given alpha. */
export function hexToRgba(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/** rgb triplet → "r,g,b" for fast template-literal gradient stops. */
export const rgbStr = (rgb: [number, number, number]): string => rgb.join(',');

const ROMANS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
export const ordinalWord = (n: number): string => ROMANS[n - 1] ?? String(n);

/** Device pixel ratio capped at 2 to keep canvas fill-rate sane on retina. */
export const dpr = (): number => Math.min(window.devicePixelRatio || 1, 2);
