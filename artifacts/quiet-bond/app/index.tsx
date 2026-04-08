import { Redirect } from "expo-router";
import { useApp } from "@/contexts/AppContext";

export default function RootIndex() {
  const { onboardingDone } = useApp();
  if (onboardingDone) {
    return <Redirect href="/(tabs)" />;
  }
  return <Redirect href="/onboarding" />;
}
