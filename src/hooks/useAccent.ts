import { useCallback } from 'react';
import { DEFAULT_ACCENT } from '@/data/chakras';
import { rgbStr } from '@/lib/math';

/**
 * Drives the global --accent-color / --accent-glow CSS variables so the
 * whole shell (tab bar, controls, dots) tints toward whichever chakra is
 * in focus, then settles back to the crown's violet at rest.
 */
export function useAccent() {
  const setAccent = useCallback((hex: string, rgb: [number, number, number]) => {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', hex);
    root.style.setProperty('--accent-glow', `rgba(${rgbStr(rgb)},0.55)`);
  }, []);

  const resetAccent = useCallback(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', DEFAULT_ACCENT.hex);
    root.style.setProperty('--accent-glow', DEFAULT_ACCENT.glow);
  }, []);

  return { setAccent, resetAccent };
}
