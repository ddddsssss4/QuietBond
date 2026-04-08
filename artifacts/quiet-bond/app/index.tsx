import { Redirect } from "expo-router";
import { useAuth } from "@/lib/auth";
import { useApp } from "@/contexts/AppContext";

export default function RootIndex() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isReady, onboardingDone } = useApp();

  if (authLoading || !isReady) return null;
  if (!isAuthenticated) return <Redirect href="/onboarding" />;
  if (!onboardingDone) return <Redirect href="/account-setup" />;
  return <Redirect href="/ai-creation" />;
}
