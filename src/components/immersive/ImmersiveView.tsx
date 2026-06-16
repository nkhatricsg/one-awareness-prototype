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

  // Stop any tone when the view closes or the chakra changes.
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
      {/* Dynamic bloom background */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse at 50% 26%, ${hexToRgba(
            accent,
            0.22,
          )} 0%, ${hexToRgba(accent, 0.06)} 42%, #03040c 100%)`,
          transition: 'background .7s ease',
        }}
      />

      {/* Top close row */}
      <div className="absolute left-0 right-0 top-0 z-10 flex h-[54px] items-center justify-between px-[18px]">
        <button
          onClick={closeImmersive}
          aria-label="Return to Mandala"
          className="flex items-center gap-2 text-xs uppercase tracking-[.22em] text-white/50 transition-colors duration-300 hover:text-white/90"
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

        {/* Position strip */}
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
                        transform: 'scale(1.5)',
                        background: c.colorHex,
                        boxShadow: `0 0 8px ${hexToRgba(c.colorHex, 0.7)}`,
                      }
                    : { background: 'rgba(255,255,255,.2)' }
                }
              />
            );
          })}
        </div>

        <div className="select-none text-[10px] tracking-widest text-white/20">↓ swipe to close</div>
      </div>

      {/* Featured orb */}
      <ImmersiveCanvas chakra={chakra} active={immersiveOpen} />

      {/* Navigation arrows */}
      <button
        onClick={goPrev}
        aria-label="Previous chakra"
        className="absolute left-3 top-1/2 z-[12] flex h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/5 opacity-65 backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:opacity-100"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        onClick={goNext}
        aria-label="Next chakra"
        className="absolute right-3 top-1/2 z-[12] flex h-[42px] w-[42px] -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/5 opacity-65 backdrop-blur-md transition-all duration-300 hover:bg-white/10 hover:opacity-100"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5">
          <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Scrollable content card. A subtle horizontal nudge follows the
          finger to hint at the swipe (full card crossfade on commit). */}
      <div
        key={chakra.id}
        className="scroll-thin absolute inset-0 z-[2] overflow-y-auto"
        style={{
          transform: `translateX(${hDrag * 28}px)`,
          transition: hDrag ? 'none' : 'transform .4s cubic-bezier(.22,1,.36,1), opacity .4s ease',
          animation: 'fadeInSlow .5s ease',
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
