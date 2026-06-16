import { useEffect, useState } from 'react';
import { CHAKRAS, DAILY_INVITATIONS } from '@/data/chakras';
import { useAppStore } from '@/lib/store';
import { SacredGeo } from '@/components/SacredGeo';

interface NowProps {
  active: boolean;
}

/** The landing space: a daily living invitation and the doorway in. */
export function Now({ active }: NowProps) {
  const { setActiveTab, lastChakraId } = useAppStore();
  const [invitation, setInvitation] = useState(DAILY_INVITATIONS[0]);

  // Refresh the invitation whenever this tab becomes active.
  useEffect(() => {
    if (!active) return;
    setInvitation((prev) => {
      let next = prev;
      while (next === prev && DAILY_INVITATIONS.length > 1) {
        next = DAILY_INVITATIONS[Math.floor(Math.random() * DAILY_INVITATIONS.length)];
      }
      return next;
    });
  }, [active]);

  const lastChakra = lastChakraId ? CHAKRAS.find((c) => c.id === lastChakraId) : null;

  return (
    <div className="ambient-bg absolute inset-0 h-full w-full overflow-y-auto scroll-thin">
      <SacredGeo variant="full" />
      <div className="relative z-10 flex min-h-full flex-col items-center px-6 pb-40 pt-14 sm:px-10 sm:pt-20">
        <div className="mb-6 animate-om-breathe">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30">
              <span className="fs glow-text text-xl">ॐ</span>
            </div>
          </div>
        </div>

        <p className="animate-fade-in-up text-[11px] uppercase tracking-ritual text-white/40" style={{ animationDelay: '.1s' }}>
          One Awareness
        </p>
        <h1
          className="fs glow-text mt-2 animate-fade-in-up text-center text-3xl tracking-wide sm:text-4xl"
          style={{ animationDelay: '.25s' }}
        >
          Welcome back to now
        </h1>

        <div
          className="glass-panel glow-card mt-10 w-full max-w-md animate-fade-in-up px-6 py-7 text-center"
          style={{ animationDelay: '.5s' }}
        >
          <p className="mb-3 text-[10px] uppercase tracking-[.3em] text-white/35">
            Today's Living Invitation
          </p>
          <p className="fs text-lg italic leading-relaxed text-white/85 sm:text-xl">{invitation}</p>
        </div>

        <div className="mt-6 max-w-md animate-fade-in-up text-center" style={{ animationDelay: '.8s' }}>
          {lastChakra ? (
            <p className="fs text-sm italic leading-relaxed text-white/45 sm:text-base">
              Last time, you rested for a while with the{' '}
              <span style={{ color: lastChakra.colorHex }}>{lastChakra.english}</span> —{' '}
              {lastChakra.theme.toLowerCase()}. No need to return there; only if it calls.
            </p>
          ) : (
            <p className="fs text-sm italic leading-relaxed text-white/45 sm:text-base">
              Whenever you're ready, the seven gates are here — waiting without waiting.
            </p>
          )}
        </div>

        <button
          onClick={() => setActiveTab('gateway')}
          className="glass-panel glow-card mt-10 flex w-full max-w-md animate-fade-in-up items-center gap-5 px-6 py-6 text-left transition-all duration-500 hover:-translate-y-px"
          style={{ animationDelay: '1.05s' }}
        >
          <div
            className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full"
            style={{ background: 'radial-gradient(circle,rgba(205,182,242,.35),rgba(205,182,242,.05))' }}
          >
            <div className="h-8 w-8 rounded-full border border-white/40" />
            <div className="absolute inset-0 animate-om-breathe rounded-full border border-white/10" />
          </div>
          <div className="flex-1">
            <p className="fs glow-text text-xl sm:text-2xl">Enter the Gateway</p>
            <p className="mt-1 text-sm leading-relaxed text-white/45">
              Seven gates of light, each a doorway back to what is already here.
            </p>
          </div>
          <svg viewBox="0 0 24 24" className="h-5 w-5 flex-shrink-0 text-white/40">
            <path stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
          </svg>
        </button>

        <div className="mt-12 max-w-md animate-fade-in-up text-center" style={{ animationDelay: '1.3s' }}>
          <p className="fs text-sm italic leading-relaxed text-white/40">
            Nothing here needs to be achieved.
            <br />
            What you are looking for is what is looking.
          </p>
        </div>
      </div>
    </div>
  );
}
