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

interface AppState {
  onboardingDone: boolean;
  user: UserProfile | null;
}

interface AppContextType extends AppState {
  isReady: boolean;
  completeOnboarding: (user: UserProfile) => void;
  resetOnboarding: () => void;
}

const STORAGE_KEY = "@quietbond_state";

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [state, setState] = useState<AppState>({
    onboardingDone: false,
    user: null,
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as AppState;
          setState(saved);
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
    persist({ onboardingDone: false, user: null });
  }, [persist]);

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
