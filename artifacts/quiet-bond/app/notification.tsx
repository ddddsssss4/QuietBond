import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function NotificationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matches, notifications, updateMatch, clearNotification } = useApp();
  const glow = useRef(new Animated.Value(0.5)).current;

  const notifMatch = matches.find((m) => notifications.includes(m.id));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.5, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  if (!notifMatch) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <ChevronLeft size={24} color={colors.mutedForeground} />
          </Pressable>
        </View>
        <View style={styles.emptyCenter}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>No new notifications</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <View style={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]}>
        <View style={styles.center}>
          <Animated.View style={[styles.glowRing, { borderColor: `${colors.accent}44`, opacity: glow }]} />
          <View style={[styles.blurCircle, { backgroundColor: `${colors.accent}22` }]}>
            <View style={[styles.innerBlur, { backgroundColor: `${colors.accent}18` }]}>
              <Text style={[styles.circleText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>?</Text>
            </View>
          </View>

          <Text style={[styles.headline, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Someone liked your vibe</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Match #{notifMatch.matchNumber} found your AI's conversation interesting. What do you want to do?
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.btn, styles.primaryBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => {
              clearNotification(notifMatch.id);
              router.replace({ pathname: "/ai-conversation/[id]", params: { id: notifMatch.id } });
            }}
          >
            <Text style={[styles.btnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Talk to their AI</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => {
              clearNotification(notifMatch.id);
              updateMatch(notifMatch.id, { status: "mutual" });
              router.replace({ pathname: "/match-unlock/[id]", params: { id: notifMatch.id } });
            }}
          >
            <Text style={[styles.btnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Accept Match</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.ghostBtn, { opacity: pressed ? 0.6 : 1 }]}
            onPress={() => { clearNotification(notifMatch.id); router.back(); }}
          >
            <Text style={[styles.ghostBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Ignore for now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  emptyCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 16 },
  content: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between", paddingTop: 20 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20 },
  glowRing: { position: "absolute", width: 200, height: 200, borderRadius: 100, borderWidth: 1 },
  blurCircle: { width: 120, height: 120, borderRadius: 60, alignItems: "center", justifyContent: "center" },
  innerBlur: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center" },
  circleText: { fontSize: 32 },
  headline: { fontSize: 28, textAlign: "center", lineHeight: 34 },
  sub: { fontSize: 16, textAlign: "center", lineHeight: 24, maxWidth: 300 },
  actions: { gap: 10 },
  btn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  primaryBtn: { borderWidth: 0 },
  btnText: { fontSize: 16 },
  ghostBtn: { height: 48, alignItems: "center", justifyContent: "center" },
  ghostBtnText: { fontSize: 15 },
});
