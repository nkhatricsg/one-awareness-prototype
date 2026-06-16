import { useRef, type PointerEvent as ReactPointerEvent } from 'react';

interface SwipeHandlers {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeDown: () => void;
  /** Live horizontal drag fraction (-1..1 of viewport) for rubber-banding. */
  onDrag?: (dxFraction: number) => void;
  /** Live vertical drag in px (downward only) for the close gesture. */
  onDragVertical?: (dy: number) => void;
  onRelease?: () => void;
}

const H_THRESHOLD = 0.2; // 20% of viewport width triggers nav
const V_THRESHOLD = 65; // px downward triggers close

/**
 * Pointer-based swipe detection that distinguishes a horizontal chakra
 * swipe from a vertical close gesture, with live drag callbacks so the
 * view can rubber-band under the finger.
 */
export function useSwipe(handlers: SwipeHandlers) {
  const state = useRef({ on: false, x0: 0, y0: 0, dx: 0, dy: 0, moved: false, axis: '' as '' | 'h' | 'v' });

  const onPointerDown = (e: ReactPointerEvent) => {
    state.current = { on: true, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false, axis: '' };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const s = state.current;
    if (!s.on || !e.buttons) return;
    s.dx = e.clientX - s.x0;
    s.dy = e.clientY - s.y0;
    if (Math.abs(s.dx) > 9 || Math.abs(s.dy) > 9) s.moved = true;
    if (!s.moved) return;

    if (!s.axis) {
      s.axis = Math.abs(s.dy) > Math.abs(s.dx) * 1.6 && s.dy > 0 ? 'v' : Math.abs(s.dx) > Math.abs(s.dy) * 1.2 ? 'h' : '';
    }

    if (s.axis === 'v' && s.dy > 0) {
      handlers.onDragVertical?.(Math.min(s.dy * 0.6, 88));
    } else if (s.axis === 'h') {
      handlers.onDrag?.(s.dx / window.innerWidth);
    }
  };

  const onPointerUp = () => {
    const s = state.current;
    s.on = false;
    handlers.onRelease?.();
    if (!s.moved) return;
    if (s.axis === 'v' && s.dy > V_THRESHOLD) {
      handlers.onSwipeDown();
      return;
    }
    if (s.axis === 'h' && Math.abs(s.dx) > window.innerWidth * H_THRESHOLD) {
      if (s.dx < 0) handlers.onSwipeLeft();
      else handlers.onSwipeRight();
    }
  };

  return { onPointerDown, onPointerMove, onPointerUp };
}
