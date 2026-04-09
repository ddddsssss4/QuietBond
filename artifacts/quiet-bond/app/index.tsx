import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "@/lib/auth";
import { apiGet } from "@/lib/api";

type RouteStatus = "loading" | "unauthenticated" | "needs-setup" | "ready";

export default function RootIndex() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [status, setStatus] = useState<RouteStatus>("loading");

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setStatus("unauthenticated");
      return;
    }

    setStatus("loading");
    apiGet<{ agentId: string | null }>("/elevenlabs/status")
      .then((res) => {
        setStatus(res.data?.agentId ? "ready" : "needs-setup");
      })
      .catch(() => {
        setStatus("needs-setup");
      });
  }, [authLoading, isAuthenticated]);

  if (status === "loading") return null;
  if (status === "unauthenticated") return <Redirect href="/onboarding" />;
  if (status === "needs-setup") return <Redirect href="/account-setup" />;
  return <Redirect href="/(tabs)" />;
}
