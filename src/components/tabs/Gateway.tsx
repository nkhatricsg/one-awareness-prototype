import { CHAKRAS } from '@/data/chakras';
import { useAppStore } from '@/lib/store';
import { Mandala } from '@/components/chakra/Mandala';

interface GatewayProps {
  active: boolean;
}

/** The Gateway: the living mandala plus its light overlay of controls. */
export function Gateway({ active }: GatewayProps) {
  const { visited, breatheMode, toggleBreathe, immersiveOpen } = useAppStore();

  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden">
      <Mandala active={active} />

      {/* Top controls */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-8">
        <div className="fs px-2 text-sm uppercase tracking-[.25em] text-white/35">The Gateway</div>
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-2">
            {CHAKRAS.map((c) => {
              const seen = visited.has(c.id);
              return (
                <span
                  key={c.id}
                  className="h-[7px] w-[7px] rounded-full transition-all duration-700"
                  style={
                    seen
                      ? { background: c.colorHex, boxShadow: `0 0 8px ${c.colorHex}` }
                      : { background: 'rgba(255,255,255,.18)' }
                  }
                />
              );
            })}
          </div>
          <button
            onClick={toggleBreathe}
            className={`ctrl-btn rounded-full px-4 py-2 text-xs uppercase tracking-[.2em] text-white/70 ${
              breatheMode ? 'active' : ''
            }`}
          >
            {breatheMode ? 'Breathing together…' : 'Breathe with the Mandala'}
          </button>
        </div>
      </div>

      {/* Caption */}
      <div
        className={`pointer-events-none absolute left-0 right-0 top-[14%] z-10 px-8 text-center transition-opacity duration-700 ${
          immersiveOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="fs text-sm italic text-white/40 sm:text-base">
          Touch any light to rest your attention there.
        </p>
      </div>

      {/* Drag hint */}
      <div
        className={`pointer-events-none absolute bottom-[110px] left-0 right-0 z-[15] text-center transition-opacity duration-1000 ${
          immersiveOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="fs text-xs italic tracking-wide text-white/25">
          or drag along the column to flow between chakras
        </p>
      </div>
    </div>
  );
}
