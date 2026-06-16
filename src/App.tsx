import type { TabId } from '@/types';
import { AppProvider, useAppStore } from '@/lib/store';
import { Now } from '@/components/tabs/Now';
import { Gateway } from '@/components/tabs/Gateway';
import { Reflections } from '@/components/tabs/Reflections';
import { You } from '@/components/tabs/You';
import { ImmersiveView } from '@/components/immersive/ImmersiveView';
import { TabBar } from '@/components/TabBar';

/** A tab is mounted but visually hidden when inactive (preserving state). */
function TabScreen({ id, active, children }: { id: TabId; active: boolean; children: React.ReactNode }) {
  return (
    <div
      role="tabpanel"
      aria-hidden={!active}
      className={`absolute inset-0 h-full w-full transition-[opacity,transform,visibility] duration-700 ${
        active
          ? 'visible scale-100 opacity-100'
          : 'invisible pointer-events-none scale-[.99] opacity-0'
      }`}
      data-tab={id}
    >
      {children}
    </div>
  );
}

function Shell() {
  const { activeTab } = useAppStore();

  return (
    <div className="absolute inset-0 h-full w-full">
      <TabScreen id="now" active={activeTab === 'now'}>
        <Now active={activeTab === 'now'} />
      </TabScreen>

      <TabScreen id="gateway" active={activeTab === 'gateway'}>
        <Gateway active={activeTab === 'gateway'} />
      </TabScreen>

      <TabScreen id="reflections" active={activeTab === 'reflections'}>
        <Reflections />
      </TabScreen>

      <TabScreen id="you" active={activeTab === 'you'}>
        <You />
      </TabScreen>

      {/* Immersive view lives above tabs, below the tab bar. */}
      <ImmersiveView />

      <TabBar />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
