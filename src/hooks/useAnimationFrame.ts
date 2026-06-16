import { useEffect, useRef } from 'react';

/**
 * A single shared requestAnimationFrame loop. The callback receives the
 * delta time in ms. `active` lets a caller pause the loop (e.g. when a
 * tab is off-screen) without tearing down the subscription.
 */
export function useAnimationFrame(
  callback: (dt: number) => void,
  active = true,
): void {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      cbRef.current(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}
