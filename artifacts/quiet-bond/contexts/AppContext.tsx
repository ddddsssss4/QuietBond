import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  lookingFor: string;
  values: string[];
  personality: string;
}

export interface Match {
  id: string;
  matchNumber: number;
  compatibilityScore: number;
  tags: string[];
  status: "new" | "talking" | "ended" | "mutual";
}

export interface Interaction {
  id: string;
  type: "liked" | "mutual";
  title: string;
  subtitle: string;
  timeAgo: string;
}

interface AppState {
  onboardingDone: boolean;
  user: UserProfile | null;
  matches: Match[];
  interactions: Interaction[];
}

interface AppContextType extends AppState {
  isReady: boolean;
  completeOnboarding: (user: UserProfile) => void;
  resetOnboarding: () => void;
}

const STORAGE_KEY = "@quietbond_state";

const MOCK_MATCHES: Match[] = [
  {
    id: "m1",
    matchNumber: 21,
    compatibilityScore: 92,
    tags: ["Ambitious", "Family-oriented"],
    status: "talking",
  },
  {
    id: "m2",
    matchNumber: 18,
    compatibilityScore: 86,
    tags: ["Creative", "Introvert"],
    status: "ended",
  },
  {
    id: "m3",
    matchNumber: 34,
    compatibilityScore: 79,
    tags: ["Adventurous", "Curious"],
    status: "new",
  },
];

const MOCK_INTERACTIONS: Interaction[] = [
  {
    id: "i1",
    type: "liked",
    title: "Someone liked your vibe",
    subtitle: "They talked to your AI clone and felt a connection",
    timeAgo: "2h",
  },
  {
    id: "i2",
    type: "mutual",
    title: "Mutual Match!",
    subtitle: "It's time to meet",
    timeAgo: "5h",
  },
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [state, setState] = useState<AppState>({
    onboardingDone: false,
    user: null,
    matches: MOCK_MATCHES,
    interactions: MOCK_INTERACTIONS,
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as Partial<AppState>;
          setState((prev) => ({ ...prev, ...saved }));
        } catch {}
      }
      setIsReady(true);
    });
  }, []);

  const persist = useCallback((next: AppState) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setState(next);
  }, []);

  const completeOnboarding = useCallback((user: UserProfile) => {
    persist({ ...state, onboardingDone: true, user });
  }, [state, persist]);

  const resetOnboarding = useCallback(() => {
    persist({ ...state, onboardingDone: false, user: null });
  }, [state, persist]);

  return (
    <AppContext.Provider value={{ ...state, isReady, completeOnboarding, resetOnboarding }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
