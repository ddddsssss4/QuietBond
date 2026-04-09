import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "@/lib/auth";
import { apiGet } from "@/lib/api";

export default function RootIndex() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [checking, setChecking] = useState(false);
  const [setupDone, setSetupDone] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setSetupDone(false);
      return;
    }
    setChecking(true);
    apiGet<{ agentId: string | null }>("/elevenlabs/status")
      .then((res) => {
        setSetupDone(!!res.data?.agentId);
      })
      .finally(() => setChecking(false));
  }, [isAuthenticated]);

  if (authLoading || checking) return null;
  if (!isAuthenticated) return <Redirect href="/onboarding" />;
  if (!setupDone) return <Redirect href="/account-setup" />;
  return <Redirect href="/(tabs)" />;
}
