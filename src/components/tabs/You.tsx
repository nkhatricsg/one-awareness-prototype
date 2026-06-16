import { CHAKRAS } from '@/data/chakras';
import { useAppStore } from '@/lib/store';
import { SacredGeo } from '@/components/SacredGeo';

/** A caring, unhurried space — gentle presence history and preferences. */
export function You() {
  const { setActiveTab, visited, savedPointers } = useAppStore();

  const visitedChakras = CHAKRAS.filter((c) => visited.has(c.id));
  const visitedNames =
    visitedChakras.length > 0
      ? visitedChakras.map((c) => c.english.replace(' Chakra', '')).join(', ')
      : 'none yet';

  return (
    <div className="ambient-bg absolute inset-0 h-full w-full overflow-y-auto scroll-thin">
      <SacredGeo variant="minimal" />
      <div className="relative z-10 mx-auto min-h-full max-w-2xl px-6 pb-40 pt-14 sm:px-10 sm:pt-20">
        <p className="mb-2 text-[11px] uppercase tracking-ritual text-white/40">Caring &amp; Unhurried</p>
        <h1 className="fs glow-text mb-2 text-3xl sm:text-4xl">You</h1>
        <p className="fs mb-10 text-base italic leading-relaxed text-white/45 sm:text-lg">
          Settle in. Nothing here is a measurement of how you're doing — only small ways to make this
          space feel like yours.
        </p>

        <section className="mb-10">
          <p className="mb-4 text-[10px] uppercase tracking-[.3em] text-white/35">
            A Gentle Presence History
          </p>
          <div className="glass-panel px-5 py-5">
            <p className="fs italic leading-relaxed text-white/80">
              You have rested with the Mandala a handful of times. Gates visited with quiet attention:{' '}
              <span className="text-white/95">{visitedNames}</span>. There is no record beyond this —
              only the noticing.
            </p>
          </div>
        </section>

        <section className="mb-10">
          <p className="mb-4 text-[10px] uppercase tracking-[.3em] text-white/35">Sound &amp; Tone</p>
          <div className="glass-panel divide-y divide-white/[.06]">
            <ToggleRow
              title="Ambient chakra tones"
              subtitle="Play gentle generative tones in the Gateway"
              defaultOn
            />
            <ToggleRow
              title="Loop tones by default"
              subtitle="Let a chakra's tone continue until you move on"
            />
          </div>
        </section>

        <section className="mb-10">
          <p className="mb-4 text-[10px] uppercase tracking-[.3em] text-white/35">
            Favorites &amp; Resonances
          </p>
          <div className="glass-panel flex items-center justify-between px-5 py-5">
            <p className="text-sm text-white/70 sm:text-base">
              {savedPointers.length} pointer{savedPointers.length === 1 ? '' : 's'} saved in Reflections
            </p>
            <button
              onClick={() => setActiveTab('reflections')}
              className="ctrl-btn rounded-full px-4 py-2 text-[11px] uppercase tracking-[.2em] text-white/60"
            >
              View
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function ToggleRow({
  title,
  subtitle,
  defaultOn = false,
}: {
  title: string;
  subtitle: string;
  defaultOn?: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <div>
        <p className="text-sm sm:text-base">{title}</p>
        <p className="mt-0.5 text-xs text-white/35">{subtitle}</p>
      </div>
      <button
        className="relative h-7 w-12 rounded-full border border-white/15 bg-white/10"
        aria-pressed={defaultOn}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white/80 transition-all duration-300 ${
            defaultOn ? 'left-[26px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}
