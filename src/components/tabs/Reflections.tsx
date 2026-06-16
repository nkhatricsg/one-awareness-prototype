import { useAppStore } from '@/lib/store';
import { SacredGeo } from '@/components/SacredGeo';

/** A quiet place to hold what has landed. Pulls in any saved pointers. */
export function Reflections() {
  const { savedPointers } = useAppStore();

  const seedReflections = [
    {
      label: 'A quiet morning',
      body: 'Sat for a few minutes before the day began. Noticed thoughts arriving and leaving on their own — nothing to do with them.',
      color: undefined as string | undefined,
    },
    {
      label: 'Crown · Sahasrara',
      body: 'This is what is reading these words right now — wide open, already complete.',
      color: '#cdb6f2',
    },
  ];

  return (
    <div className="ambient-bg absolute inset-0 h-full w-full overflow-y-auto scroll-thin">
      <SacredGeo variant="triangle" />
      <div className="relative z-10 mx-auto min-h-full max-w-2xl px-6 pb-40 pt-14 sm:px-10 sm:pt-20">
        <p className="mb-2 text-[11px] uppercase tracking-ritual text-white/40">Private &amp; Spacious</p>
        <h1 className="fs glow-text mb-2 text-3xl sm:text-4xl">Reflections</h1>
        <p className="fs mb-8 text-base italic leading-relaxed text-white/45 sm:text-lg">
          A quiet place to keep what has landed — not to track progress, only to let it be held.
        </p>

        <button className="glass-panel glow-card mb-8 flex w-full items-center gap-4 px-5 py-4 text-left">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-white/20">
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
          </div>
          <div>
            <p className="fs text-lg sm:text-xl">New Reflection</p>
            <p className="text-sm text-white/40">Write a few words, or simply sit with what's here</p>
          </div>
        </button>

        <p className="mb-4 text-[10px] uppercase tracking-[.3em] text-white/35">Resonances</p>
        <div className="space-y-4">
          {savedPointers.map((c) => (
            <div key={`saved-${c.id}`} className="glass-panel px-5 py-4">
              <p className="mb-1 text-[10px] uppercase tracking-[.2em] text-white/35">
                {c.english} · {c.sanskrit}
              </p>
              <p className="fs italic leading-relaxed text-white/85">{c.inquiry}</p>
            </div>
          ))}
          {seedReflections.map((r) => (
            <div key={r.label} className="glass-panel px-5 py-4">
              <p className="mb-1 text-[10px] uppercase tracking-[.2em]" style={{ color: r.color ?? 'rgba(255,255,255,.35)' }}>
                {r.label}
              </p>
              <p className="fs italic leading-relaxed text-white/85">{r.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
