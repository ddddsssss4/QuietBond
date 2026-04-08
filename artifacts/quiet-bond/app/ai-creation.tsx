import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mic } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";

const STEPS = [
  { label: "Analyzing your personality", duration: 2000 },
  { label: "Mapping communication style", duration: 2500 },
  { label: "Generating voice clone", duration: 2000 },
];

export default function AICreationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (stepIndex < STEPS.length) {
      const t = setTimeout(() => setStepIndex(stepIndex + 1), STEPS[stepIndex]?.duration ?? 2000);
      return () => clearTimeout(t);
    } else {
      setDone(true);
    }
  }, [stepIndex]);

  const handleEnter = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.inner, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 40), paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]}>
        <View style={styles.top}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Creating your{"\n"}AI persona…</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Your clone will speak for you, in your voice.</Text>
        </View>

        <View style={styles.glowArea}>
          <Animated.View style={[styles.glowOuter, { borderColor: `${colors.accent}22`, transform: [{ scale: pulse }] }]} />
          <Animated.View style={[styles.glowMid, { borderColor: `${colors.accent}44`, opacity: glow }]} />
          <View style={[styles.glowCenter, { backgroundColor: `${colors.accent}18` }]}>
            <Animated.View style={[styles.innerCircle, { backgroundColor: `${colors.accent}30`, transform: [{ scale: pulse }] }]}>
              <View style={[styles.core, { backgroundColor: colors.accent }]} />
            </Animated.View>
          </View>
        </View>

        <View style={[styles.steps, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {STEPS.map((step, i) => {
            const isActive = stepIndex === i;
            const isDone = stepIndex > i;
            return (
              <View key={i} style={[styles.step, i < STEPS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                <View style={[styles.stepDot, { backgroundColor: isDone ? colors.accent : isActive ? `${colors.accent}55` : colors.surfaceVariant }]} />
                <Text style={[styles.stepLabel, { color: isDone || isActive ? colors.foreground : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{step.label}</Text>
                {isDone && <Text style={[styles.stepCheck, { color: colors.accent }]}>✓</Text>}
                {isActive && !isDone && (
                  <View style={styles.dots}>
                    {[0, 1, 2].map((d) => (
                      <View key={d} style={[styles.dot, { backgroundColor: colors.accent }]} />
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.bottom}>
          <Pressable style={[styles.voiceBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}>
            <Mic size={18} color={colors.mutedForeground} />
            <Text style={[styles.voiceBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Record your voice (optional)</Text>
          </Pressable>

          {done && (
            <Pressable
              style={({ pressed }) => [styles.enterBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
              onPress={handleEnter}
            >
              <Text style={[styles.enterBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Enter Matching</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  top: { gap: 8 },
  title: { fontSize: 36, lineHeight: 42 },
  subtitle: { fontSize: 15 },
  glowArea: { alignItems: "center", justifyContent: "center", height: 200 },
  glowOuter: { position: "absolute", width: 180, height: 180, borderRadius: 90, borderWidth: 1 },
  glowMid: { position: "absolute", width: 140, height: 140, borderRadius: 70, borderWidth: 1 },
  glowCenter: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center" },
  innerCircle: { width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center" },
  core: { width: 28, height: 28, borderRadius: 14 },
  steps: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  step: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 16 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepLabel: { flex: 1, fontSize: 15 },
  stepCheck: { fontSize: 14 },
  dots: { flexDirection: "row", gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  bottom: { gap: 12 },
  voiceBtn: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 16 },
  voiceBtnText: { fontSize: 15 },
  enterBtn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  enterBtnText: { fontSize: 16 },
});
