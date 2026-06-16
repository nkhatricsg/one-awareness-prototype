import { useState } from 'react';
import type { Chakra } from '@/types';
import { hexToRgba, ordinalWord } from '@/lib/math';
import { Yantra } from './Yantra';
import { SoundPlayer } from './SoundPlayer';

interface ChakraCardProps {
  chakra: Chakra;
  playing: boolean;
  loop: boolean;
  getAnalyser: () => AnalyserNode | null;
  onToggleSound: () => void;
  onToggleLoop: () => void;
  onSave: (chakra: Chakra) => void;
}

/**
 * The full contemplative detail for one gate — Sanskrit name, bija
 * mantra, associations, the non-dual pointer, yantra, generative tone,
 * and an invitation to carry the pointer into the day.
 */
export function ChakraCard({
  chakra,
  playing,
  loop,
  getAnalyser,
  onToggleSound,
  onToggleLoop,
  onSave,
}: ChakraCardProps) {
  const h = chakra.colorHex;
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    onSave(chakra);
  };

  return (
    <div className="px-5 sm:px-8">
      {/* Title */}
      <div className="pb-8 pt-4 text-center">
        <p
          className="mb-2 text-[10px] uppercase tracking-[.38em]"
          style={{ color: hexToRgba(h, 0.5) }}
        >
          {ordinalWord(chakra.id)} · Chakra
        </p>
        <h2
          className="fs mb-2 text-5xl glow-text sm:text-6xl"
          style={{
            color: h,
            textShadow: `0 0 32px ${hexToRgba(h, 0.6)}, 0 0 80px ${hexToRgba(h, 0.2)}`,
          }}
        >
          {chakra.sanskrit}
        </h2>
        <p className="text-sm uppercase tracking-[.24em] text-white/40">{chakra.english}</p>
      </div>

      {/* Mantra */}
      <div
        className="mb-8 flex items-center justify-center gap-5 border-y py-6"
        style={{ borderColor: hexToRgba(h, 0.18) }}
      >
        <span
          className="fs text-5xl sm:text-6xl"
          style={{ color: h, textShadow: `0 0 22px ${hexToRgba(h, 0.65)}` }}
        >
          {chakra.mantraDevanagari}
        </span>
        <div>
          <p className="fs text-xl italic text-white/82 sm:text-2xl">{chakra.mantraTranslit}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[.22em] text-white/32">
            Bija Mantra · seed sound
          </p>
        </div>
      </div>

      {/* Associations */}
      <div className="mb-8 grid grid-cols-3 gap-3 text-center">
        {[
          { label: 'Location', value: chakra.location },
          { label: 'Element', value: chakra.element },
          { label: 'Theme', value: chakra.theme },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl px-3 py-4"
            style={{ background: hexToRgba(h, 0.07), border: `1px solid ${hexToRgba(h, 0.16)}` }}
          >
            <p className="mb-1.5 text-[9px] uppercase tracking-[.25em] text-white/32">{item.label}</p>
            <p className="text-xs leading-snug text-white/72 sm:text-sm">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Description */}
      <p className="fs mb-10 text-center text-xl italic leading-relaxed text-white/78 sm:text-2xl">
        {chakra.description}
      </p>

      {/* The pointer — the emotional and philosophical heart */}
      <div
        className="mb-9 py-8 pl-7 pr-6"
        style={{
          borderTop: `1px solid ${hexToRgba(h, 0.14)}`,
          borderRight: `1px solid ${hexToRgba(h, 0.14)}`,
          borderBottom: `1px solid ${hexToRgba(h, 0.14)}`,
          borderLeft: `3px solid ${hexToRgba(h, 0.65)}`,
          borderRadius: '0 16px 16px 0',
          background: hexToRgba(h, 0.07),
          boxShadow: `-6px 0 32px ${hexToRgba(h, 0.07)}`,
        }}
      >
        <p
          className="mb-4 text-[10px] uppercase tracking-[.38em]"
          style={{ color: hexToRgba(h, 0.6) }}
        >
          A Pointer
        </p>
        <p className="fs text-2xl italic leading-[1.72] text-white/92 sm:text-3xl">
          {chakra.inquiry}
        </p>
      </div>

      {/* Yantra */}
      <div className="mb-8 flex justify-center">
        <div
          className="flex h-28 w-28 items-center justify-center rounded-3xl sm:h-36 sm:w-36"
          style={{ background: hexToRgba(h, 0.06), border: `1px solid ${hexToRgba(h, 0.2)}` }}
        >
          <Yantra chakra={chakra} className="h-20 w-20 sm:h-28 sm:w-28" />
        </div>
      </div>

      {/* Sound */}
      <div className="mb-7">
        <SoundPlayer
          chakra={chakra}
          playing={playing}
          loop={loop}
          getAnalyser={getAnalyser}
          onToggle={onToggleSound}
          onToggleLoop={onToggleLoop}
        />
      </div>

      {/* Embodiment + save */}
      <div className="mb-3 pt-6" style={{ borderTop: `1px solid ${hexToRgba(h, 0.13)}` }}>
        <p className="fs mb-5 text-center text-sm italic text-white/40 sm:text-base">
          How might this live in you, gently, as you move through today?
        </p>
        <button
          onClick={handleSave}
          disabled={saved}
          className="ctrl-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs uppercase tracking-[.25em] text-white/55"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4">
            <path
              fill="currentColor"
              d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
          {saved ? 'Saved to Reflections' : 'Save this pointer to Reflections'}
        </button>
        <p
          className={`mt-2 text-center text-[11px] text-white/32 transition-opacity duration-700 ${
            saved ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Gently saved. You can rest with it again any time.
        </p>
      </div>
    </div>
  );
}
