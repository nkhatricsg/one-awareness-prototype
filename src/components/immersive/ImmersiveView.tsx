import { useEffect, useRef, useState } from 'react';
import { CHAKRAS } from '@/data/chakras';
import { hexToRgba } from '@/lib/math';
import { useAppStore } from '@/lib/store';
import { useGenerativeTone } from '@/hooks/useGenerativeTone';
import { useSwipe } from '@/hooks/useSwipe';
import { ImmersiveCanvas } from './ImmersiveCanvas';
import { ChakraCard } from '@/components/chakra/ChakraCard';

/**
 * The full-screen immersive layer. Slides up from below, shows the
 * featured orb and a swipeable, scrollable detail card per chakra, and
 * returns to the mandala on swipe-down / Escape / close.
 */
export function ImmersiveView() {
  const {
    immersiveOpen,
    immersiveIndex,
    closeImmersive,
    navigateImmersive,
    savePointer,
  } = useAppStore();

  const tone = useGenerativeTone();
  const viewRef = useRef<HTMLDivElement>(null);
  const [vDrag, setVDrag] = useState(0); // live downward drag (px)
  const [hDrag, setHDrag] = useState(0); // live horizontal drag fraction

  const chakra = CHAKRAS[immersiveIndex];

  // Stop any tone when the view closes.
  useEffect(() => {
    if (!immersiveOpen) tone.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immersiveOpen]);

  const goPrev = () => navigateImmersive(immersiveIndex - 1);
  const goNext = () => navigateImmersive(immersiveIndex + 1);

  const swipe = useSwipe({
    onSwipeLeft: goNext,
    onSwipeRight: goPrev,
    onSwipeDown: closeImmersive,
    onDrag: (f) => setHDrag(f),
    onDragVertical: (dy) => setVDrag(dy),
    onRelease: () => {
      setVDrag(0);
      setHDrag(0);
    },
  });

  // Keyboard navigation.
  useEffect(() => {
    if (!immersiveOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'Escape' || e.key === 'Backspace') closeImmersive();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immersiveOpen, immersiveIndex]);

  const accent = chakra.colorHex;

  return (
    <div
      ref={viewRef}
      aria-hidden={!immersiveOpen}
      onPointerDown={swipe.onPointerDown}
      onPointerMove={swipe.onPointerMove}
      onPointerUp={swipe.onPointerUp}
      className="absolute inset-0 z-40 overflow-hidden"
      style={{
        background: '#04050e',
        transform: immersiveOpen ? `translateY(${vDrag}px)` : 'translateY(100%)',
        transition: vDrag ? 'none' : 'transform .78s cubic-bezier(.22,1,.36,1)',
        willChange: 'transform',
        pointerEvents: immersiveOpen ? 'auto' : 'none',
      }}
    >
      {/* Atmospheric floor bloom — wide, low, warm ground presence */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse 180% 55% at 50% 100%, ${hexToRgba(accent, 0.1)} 0%, transparent 62%)`,
          transition: 'background 1.2s ease',
        }}
      />

      {/* Primary orb bloom — animated breath behind the featured visual */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse 100% 58% at 50% 22%, ${hexToRgba(accent, 0.3)} 0%, ${hexToRgba(accent, 0.09)} 44%, transparent 74%)`,
          transition: 'background .8s ease',
          animation: 'bloomBreath 8s ease-in-out infinite',
        }}
      />

      {/* Top bar */}
      <div
        className="absolute left-0 right-0 top-0 z-10 flex h-[54px] items-center justify-between px-5"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 0px)' }}
      >
        {/* Back to mandala */}
        <button
          onClick={closeImmersive}
          aria-label="Return to Mandala"
          className="immersive-back-btn flex items-center gap-2 text-xs uppercase tracking-[.22em] transition-all duration-300"
          style={{ color: hexToRgba(accent, 0.55) }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4">
            <path
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M19 12H5M12 5l-7 7 7 7"
            />
          </svg>
          Mandala
        </button>

        {/* Chakra position strip */}
        <div className="flex items-center gap-[7px]">
          {CHAKRAS.map((c, i) => {
            const isActive = i === immersiveIndex;
            return (
              <button
                key={c.id}
                aria-label={`${c.sanskrit} · ${c.english}`}
                onClick={() => navigateImmersive(i)}
                className="h-1.5 w-1.5 rounded-full border-0 p-0 transition-all duration-500"
                style={
                  isActive
                    ? {
                        transform: 'scale(1.6)',
                        background: c.colorHex,
                        boxShadow: `0 0 10px ${hexToRgba(c.colorHex, 0.85)}`,
                      }
                    : { background: 'rgba(255,255,255,.15)' }
                }
              />
            );
          })}
        </div>

        {/* Swipe-down close indicator */}
        <button
          onClick={closeImmersive}
          aria-label="Close"
          className="flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 hover:opacity-80"
          style={{
            border: `1px solid ${hexToRgba(accent, 0.28)}`,
            color: hexToRgba(accent, 0.45),
          }}
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
            <path
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              d="M6 9l6 6 6-6"
            />
          </svg>
        </button>
      </div>

      {/* Featured orb */}
      <ImmersiveCanvas chakra={chakra} active={immersiveOpen} />

      {/* Veil — softly dissolves the canvas edge into the dark background */}
      <div
        className="pointer-events-none absolute left-0 right-0 z-[3]"
        style={{
          top: 'calc(40vh - 48px)',
          height: '96px',
          background: 'linear-gradient(to bottom, transparent 0%, #04050e 100%)',
        }}
      />

      {/* Navigation arrows */}
      <button
        onClick={goPrev}
        aria-label="Previous chakra"
        className="immersive-nav-arrow absolute left-3 top-1/2 z-[12] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-md transition-all duration-300"
        style={{
          border: `1px solid ${hexToRgba(accent, 0.22)}`,
          background: hexToRgba(accent, 0.07),
          color: hexToRgba(accent, 0.65),
        }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        onClick={goNext}
        aria-label="Next chakra"
        className="immersive-nav-arrow absolute right-3 top-1/2 z-[12] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-md transition-all duration-300"
        style={{
          border: `1px solid ${hexToRgba(accent, 0.22)}`,
          background: hexToRgba(accent, 0.07),
          color: hexToRgba(accent, 0.65),
        }}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Scrollable content card. Remounts on chakra change (key) which
          re-triggers the fadeInContent animation and resets scroll. */}
      <div
        key={chakra.id}
        className="scroll-thin absolute inset-0 z-[2] overflow-y-auto"
        style={{
          transform: `translateX(${hDrag * 28}px)`,
          transition: hDrag ? 'none' : 'transform .4s cubic-bezier(.22,1,.36,1)',
          animation: 'fadeInContent .55s cubic-bezier(.22,1,.36,1)',
        }}
      >
        <div className="pb-[110px] pt-[46vh]">
          <ChakraCard
            chakra={chakra}
            playing={tone.playing && tone.activeId === chakra.id}
            loop={tone.loop}
            getAnalyser={tone.getAnalyser}
            onToggleSound={() => tone.toggle(chakra)}
            onToggleLoop={() => tone.setLoop((l) => !l)}
            onSave={savePointer}
          />
        </div>
      </div>
    </div>
  );
}
