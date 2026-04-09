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
  matchedUserId: string;
  matchNumber?: number;
  compatibilityScore: number;
  tags: string[];
  status: "new" | "talking" | "ended" | "mutual";
  matchedUser?: { id: string; firstName: string | null; agentId: string | null } | null;
}

export interface Interaction {
  id: string;
  type: "liked" | "mutual";
  title: string;
  subtitle: string;
  timeAgo: string;
  read?: boolean;
  fromUserId?: string;
  fromUserName?: string;
  fromUserAgentId?: string | null;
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
    persist({ onboardingDone: true, user });
  }, [persist]);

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

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}
