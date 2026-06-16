import type { TabId } from '@/types';
import { useAppStore } from '@/lib/store';

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  notify?: boolean;
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const TABS: TabDef[] = [
  {
    id: 'now',
    label: 'Now',
    notify: true,
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="9" opacity=".35" />
      </svg>
    ),
  },
  {
    id: 'gateway',
    label: 'Gateway',
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <circle cx="12" cy="12" r="2.4" />
        <path d="M12 2.5c1.6 2.2 1.6 4.8 0 7-1.6-2.2-1.6-4.8 0-7z" />
        <path d="M12 21.5c1.6-2.2 1.6-4.8 0-7-1.6 2.2-1.6 4.8 0 7z" />
        <path d="M2.5 12c2.2-1.6 4.8-1.6 7 0-2.2 1.6-4.8 1.6-7 0z" />
        <path d="M21.5 12c-2.2-1.6-4.8-1.6-7 0 2.2 1.6 4.8 1.6 7 0z" />
      </svg>
    ),
  },
  {
    id: 'reflections',
    label: 'Reflections',
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <rect x="4" y="3" width="16" height="18" rx="3" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    ),
  },
  {
    id: 'you',
    label: 'You',
    icon: (
      <svg viewBox="0 0 24 24" {...stroke}>
        <circle cx="12" cy="8" r="3.4" />
        <path d="M5 21c0-4 3.1-6.5 7-6.5s7 2.5 7 6.5" />
      </svg>
    ),
  },
];

export function TabBar() {
  const { activeTab, setActiveTab, immersiveOpen } = useAppStore();

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-50 flex justify-center transition-all duration-700 ${
        immersiveOpen ? 'pointer-events-none translate-y-1.5 opacity-[0.15]' : 'opacity-100'
      }`}
      style={{
        padding: '0 max(14px, env(safe-area-inset-left)) max(14px, env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex w-full max-w-[460px] items-center justify-around gap-1 rounded-[26px] border border-white/[.08] bg-[rgba(12,14,32,.55)] p-2.5 shadow-[0_8px_32px_rgba(0,0,0,.35)] backdrop-blur-2xl">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center gap-1 rounded-[18px] px-1 pb-[7px] pt-2 transition-all duration-500 ${
                isActive ? 'tab-active' : 'text-white/45'
              }`}
              style={
                isActive
                  ? {
                      color: 'var(--accent-color)',
                      background: 'rgba(255,255,255,.06)',
                      boxShadow: '0 0 18px var(--accent-glow)',
                    }
                  : undefined
              }
            >
              <span className="relative inline-flex [&>svg]:h-[21px] [&>svg]:w-[21px]">
                {tab.icon}
                {tab.notify && (
                  <span
                    className="absolute -top-1 right-[-6px] h-1.5 w-1.5 animate-dot-breathe rounded-full"
                    style={{
                      background: 'var(--accent-color)',
                      boxShadow: '0 0 8px var(--accent-glow)',
                    }}
                  />
                )}
              </span>
              <span className="text-[10px] font-normal uppercase tracking-[.14em]">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
