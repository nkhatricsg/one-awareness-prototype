import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Chakra, TabId } from '@/types';
import { CHAKRAS } from '@/data/chakras';
import { useAccent } from '@/hooks/useAccent';

interface AppStore {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;

  immersiveOpen: boolean;
  immersiveIndex: number;
  openImmersive: (idx: number) => void;
  closeImmersive: () => void;
  navigateImmersive: (idx: number) => void;

  breatheMode: boolean;
  toggleBreathe: () => void;

  visited: Set<number>;
  lastChakraId: number | null;

  savedPointers: Chakra[];
  savePointer: (chakra: Chakra) => void;
}

const AppContext = createContext<AppStore | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { setAccent, resetAccent } = useAccent();

  const [activeTab, setActiveTabState] = useState<TabId>('now');
  const [immersiveOpen, setImmersiveOpen] = useState(false);
  const [immersiveIndex, setImmersiveIndex] = useState(0);
  const [breatheMode, setBreatheMode] = useState(false);
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const [lastChakraId, setLastChakraId] = useState<number | null>(null);
  const [savedPointers, setSavedPointers] = useState<Chakra[]>([]);
  const savedIds = useRef<Set<number>>(new Set());

  const markVisited = useCallback((idx: number) => {
    const c = CHAKRAS[idx];
    setVisited((prev) => {
      const next = new Set(prev);
      next.add(c.id);
      return next;
    });
    setLastChakraId(c.id);
  }, []);

  const applyAccent = useCallback(
    (idx: number) => {
      const c = CHAKRAS[idx];
      setAccent(c.colorHex, c.rgb);
    },
    [setAccent],
  );

  const openImmersive = useCallback(
    (idx: number) => {
      setImmersiveIndex(idx);
      setImmersiveOpen(true);
      markVisited(idx);
      applyAccent(idx);
    },
    [markVisited, applyAccent],
  );

  const closeImmersive = useCallback(() => {
    setImmersiveOpen(false);
    resetAccent();
  }, [resetAccent]);

  const navigateImmersive = useCallback(
    (idx: number) => {
      const wrapped = (idx + CHAKRAS.length) % CHAKRAS.length;
      setImmersiveIndex(wrapped);
      markVisited(wrapped);
      applyAccent(wrapped);
    },
    [markVisited, applyAccent],
  );

  const setActiveTab = useCallback(
    (tab: TabId) => {
      setActiveTabState((prev) => {
        if (prev === 'gateway' && tab !== 'gateway') {
          setImmersiveOpen(false);
          resetAccent();
        }
        return tab;
      });
    },
    [resetAccent],
  );

  const toggleBreathe = useCallback(() => {
    setBreatheMode((b) => {
      const next = !b;
      if (next) setImmersiveOpen(false);
      return next;
    });
  }, []);

  const savePointer = useCallback((chakra: Chakra) => {
    if (savedIds.current.has(chakra.id)) return;
    savedIds.current.add(chakra.id);
    setSavedPointers((prev) => [...prev, chakra]);
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      activeTab,
      setActiveTab,
      immersiveOpen,
      immersiveIndex,
      openImmersive,
      closeImmersive,
      navigateImmersive,
      breatheMode,
      toggleBreathe,
      visited,
      lastChakraId,
      savedPointers,
      savePointer,
    }),
    [
      activeTab,
      setActiveTab,
      immersiveOpen,
      immersiveIndex,
      openImmersive,
      closeImmersive,
      navigateImmersive,
      breatheMode,
      toggleBreathe,
      visited,
      lastChakraId,
      savedPointers,
      savePointer,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppStore(): AppStore {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used within AppProvider');
  return ctx;
}
