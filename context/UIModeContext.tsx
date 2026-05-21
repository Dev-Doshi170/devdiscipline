"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { supabase } from "@/lib/supabase";
import {
  applyModeClass,
  fetchProfileMode,
  readSoundEnabled,
  readStoredMode,
  updateProfileMode,
  writeSoundEnabled,
  writeStoredMode,
  type UIMode,
} from "@/lib/uiMode";

type UIModeContextValue = {
  currentMode: UIMode;
  isDev: boolean;
  isTransitioning: boolean;
  soundEnabled: boolean;
  toggleMode: () => void;
  setMode: (mode: UIMode) => void;
  toggleSound: () => void;
};

const UIModeContext = createContext<UIModeContextValue | null>(null);

export function UIModeProvider({ children }: { children: React.ReactNode }) {
  const [currentMode, setCurrentMode] = useState<UIMode>(() => readStoredMode());
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => readSoundEnabled());
  const activeUserId = useRef<string | null>(null);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyProfileMode = useCallback(async (userId: string, mounted: () => boolean) => {
    try {
      const profileMode = await fetchProfileMode(supabase, userId);
      if (!mounted() || !profileMode) return;

      if (profileMode !== readStoredMode()) {
        writeStoredMode(profileMode);
        applyModeClass(profileMode);
        setCurrentMode(profileMode);
      }
    } catch {
      // Mode sync should not block app rendering.
    }
  }, []);

  const persistMode = useCallback((mode: UIMode) => {
    writeStoredMode(mode);
    applyModeClass(mode);
    setCurrentMode(mode);
    setIsTransitioning(true);

    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = setTimeout(() => setIsTransitioning(false), 420);

    const userId = activeUserId.current;
    if (userId) {
      updateProfileMode(supabase, userId, mode).catch(() => {
        // The local mode remains responsive; Supabase will reconcile on next load.
      });
    }
  }, []);

  useEffect(() => {
    applyModeClass(readStoredMode());

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      const userId = data.session?.user.id;
      activeUserId.current = userId ?? null;
      if (!userId) return;

      void applyProfileMode(userId, () => mounted);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null;
      activeUserId.current = userId;
      if (userId) void applyProfileMode(userId, () => mounted);
    });

    return () => {
      mounted = false;
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      subscription.unsubscribe();
    };
  }, [applyProfileMode]);

  useEffect(() => {
    applyModeClass(currentMode);
  }, [currentMode]);

  const value = useMemo<UIModeContextValue>(
    () => ({
      currentMode,
      isDev: currentMode === "dev",
      isTransitioning,
      soundEnabled,
      toggleMode: () => persistMode(currentMode === "dev" ? "mauli" : "dev"),
      setMode: persistMode,
      toggleSound: () => {
        setSoundEnabled((enabled) => {
          const next = !enabled;
          writeSoundEnabled(next);
          return next;
        });
      },
    }),
    [currentMode, isTransitioning, persistMode, soundEnabled],
  );

  return <UIModeContext.Provider value={value}>{children}</UIModeContext.Provider>;
}

export function useUIMode() {
  const value = useContext(UIModeContext);
  if (!value) throw new Error("useUIMode must be used within UIModeProvider");

  return value;
}
