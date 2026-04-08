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
  status: "new" | "talking" | "liked" | "passed" | "mutual";
  summary?: string;
  aiConversationDone?: boolean;
  realName?: string;
  realAge?: number;
  realBio?: string;
}

export interface Message {
  id: string;
  text: string;
  fromMe: boolean;
  timestamp: number;
}

interface AppState {
  onboardingDone: boolean;
  user: UserProfile | null;
  matches: Match[];
  messages: Record<string, Message[]>;
  notifications: string[];
}

interface AppContextType extends AppState {
  isReady: boolean;
  completeOnboarding: (user: UserProfile) => void;
  updateMatch: (id: string, updates: Partial<Match>) => void;
  sendMessage: (matchId: string, text: string) => void;
  clearNotification: (matchId: string) => void;
  resetOnboarding: () => void;
}

const STORAGE_KEY = "@quietbond_state";

const MOCK_MATCHES: Match[] = [
  {
    id: "m1",
    matchNumber: 21,
    compatibilityScore: 87,
    tags: ["Ambitious", "Family-oriented", "Creative"],
    status: "talking",
    aiConversationDone: true,
    summary: "They value stability and long-term commitment. Strong alignment on career goals and family values.",
  },
  {
    id: "m2",
    matchNumber: 34,
    compatibilityScore: 79,
    tags: ["Adventurous", "Curious", "Warm"],
    status: "new",
    aiConversationDone: false,
    summary: "",
  },
  {
    id: "m3",
    matchNumber: 47,
    compatibilityScore: 92,
    tags: ["Intellectual", "Calm", "Loyal"],
    status: "liked",
    aiConversationDone: true,
    summary: "Deep alignment on values. They dislike superficiality and appreciate depth in conversation.",
    realName: "Maya",
    realAge: 28,
    realBio: "Reader, traveler, and overthinker. Looking for someone who asks good questions.",
  },
  {
    id: "m4",
    matchNumber: 58,
    compatibilityScore: 74,
    tags: ["Spontaneous", "Empathetic", "Open"],
    status: "new",
    aiConversationDone: false,
  },
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [state, setState] = useState<AppState>({
    onboardingDone: false,
    user: null,
    matches: MOCK_MATCHES,
    messages: {
      m3: [
        { id: "1", text: "Hi! I loved how our AIs connected. Feels rare.", fromMe: false, timestamp: Date.now() - 3600000 },
        { id: "2", text: "I noticed too — usually these conversations feel forced. This felt different.", fromMe: true, timestamp: Date.now() - 3000000 },
        { id: "3", text: "What's something you've been thinking about lately?", fromMe: false, timestamp: Date.now() - 1800000 },
      ],
    },
    notifications: ["m3"],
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

  const updateMatch = useCallback((id: string, updates: Partial<Match>) => {
    const next = {
      ...state,
      matches: state.matches.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    };
    persist(next);
  }, [state, persist]);

  const sendMessage = useCallback((matchId: string, text: string) => {
    const msg: Message = {
      id: Date.now().toString(),
      text,
      fromMe: true,
      timestamp: Date.now(),
    };
    const current = state.messages[matchId] ?? [];
    const next = { ...state, messages: { ...state.messages, [matchId]: [...current, msg] } };
    persist(next);
  }, [state, persist]);

  const clearNotification = useCallback((matchId: string) => {
    persist({ ...state, notifications: state.notifications.filter((n) => n !== matchId) });
  }, [state, persist]);

  const resetOnboarding = useCallback(() => {
    persist({ ...state, onboardingDone: false, user: null });
  }, [state, persist]);

  return (
    <AppContext.Provider value={{ ...state, isReady, completeOnboarding, updateMatch, sendMessage, clearNotification, resetOnboarding }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
