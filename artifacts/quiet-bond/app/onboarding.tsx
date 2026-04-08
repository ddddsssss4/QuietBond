import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowRight, Sparkles } from "lucide-react-native";
import React from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, isLoading, isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated]);

  const handleStart = async () => {
    const granted = await login();
    if (granted) {
      router.replace("/(tabs)");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["rgba(167,138,127,0.15)", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />
      <View style={[styles.ringOuter, { borderColor: colors.border }]} />
      <View style={[styles.ringMid, { borderColor: `${colors.accent}44` }]} />
      <View style={[styles.ringInner, { borderColor: `${colors.border}66` }]} />

      <View
        style={[
          styles.inner,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24),
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.wordmark, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            QUIET BOND
          </Text>
          <Sparkles size={16} color={colors.mutedForeground} />
        </View>

        <View style={styles.heroSection}>
          <Text style={[styles.eyebrow, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
            INTENTIONAL CONNECTION
          </Text>
          <Text style={[styles.headline, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            Meet people{"\n"}who match{"\n"}your values.
          </Text>
          <Text style={[styles.subtext, { color: "#EAE6E1", fontFamily: "Inter_400Regular" }]}>
            We start with what matters, then let AI do the awkward first talk for you. No pressure. No photo-first judgment.
          </Text>

          <View style={[styles.listContainer, { borderLeftColor: colors.border }]}>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Answer thoughtful questions about your life, values, and expectations.
            </Text>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Your AI clone handles early conversations with other people's AI.
            </Text>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              You only unlock profiles and direct chat when both sides feel it.
            </Text>
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: colors.accent, opacity: pressed || isLoading ? 0.75 : 1 },
            ]}
            onPress={handleStart}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.primaryForeground} size="small" />
            ) : (
              <>
                <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                  Get Started
                </Text>
                <ArrowRight size={18} color={colors.primaryForeground} />
              </>
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.ghostBtn, { opacity: pressed ? 0.6 : 1 }]}
            onPress={handleStart}
          >
            <Text style={[styles.ghostBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              How it works
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  ringOuter: {
    position: "absolute",
    top: 60,
    left: "50%",
    marginLeft: -130,
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    opacity: 0.5,
  },
  ringMid: {
    position: "absolute",
    top: 90,
    left: "50%",
    marginLeft: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
  },
  ringInner: {
    position: "absolute",
    top: 120,
    left: "50%",
    marginLeft: -70,
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    opacity: 0.6,
  },
  inner: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wordmark: { fontSize: 12, letterSpacing: 3 },
  heroSection: { gap: 20 },
  eyebrow: { fontSize: 11, letterSpacing: 3 },
  headline: { fontSize: 48, lineHeight: 50, letterSpacing: -1 },
  subtext: { fontSize: 17, lineHeight: 26 },
  listContainer: { borderLeftWidth: 1, paddingLeft: 16, gap: 12 },
  listItem: { fontSize: 14, lineHeight: 21 },
  buttons: { gap: 12 },
  primaryBtn: {
    height: 52,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: { fontSize: 16 },
  ghostBtn: { height: 48, alignItems: "center", justifyContent: "center" },
  ghostBtnText: { fontSize: 15 },
});
