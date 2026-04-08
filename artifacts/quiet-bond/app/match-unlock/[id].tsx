import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef } from "react";
import { Animated, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageCircle } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function MatchUnlockScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches } = useApp();
  const match = matches.find((m) => m.id === id);

  const fadeIn = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.parallel([
      Animated.timing(fadeIn, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
    ]).start();
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.4, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
    }, 1200);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.radialGlow, { opacity: glow }]} />

      <View style={[styles.inner, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 40), paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]}>
        <Animated.View style={[styles.top, { opacity: fadeIn, transform: [{ scale }] }]}>
          <View style={styles.profilePair}>
            <View style={[styles.profileCircle, { backgroundColor: `${colors.accent}33` }]}>
              <Text style={[styles.profileInitial, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>You</Text>
            </View>
            <View style={[styles.connectLine, { backgroundColor: `${colors.accent}55` }]} />
            <View style={[styles.profileCircle, { backgroundColor: `${colors.surfaceVariant}` }]}>
              <Text style={[styles.profileInitial, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>{match?.realName?.[0] ?? "?"}</Text>
            </View>
          </View>

          <Text style={[styles.heading, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>There's something here.</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>It's a match. Now meet the real person.</Text>
        </Animated.View>

        {match?.realName && (
          <Animated.View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: `${colors.accent}44`, opacity: fadeIn }]}>
            <View style={[styles.cardAvatar, { backgroundColor: `${colors.accent}22` }]}>
              <Text style={[styles.cardAvatarText, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>{match.realName[0]}</Text>
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[styles.realName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>{match.realName}, {match.realAge}</Text>
              <Text style={[styles.realBio, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={2}>{match.realBio}</Text>
              <View style={styles.tags}>
                {match.tags.map((t) => (
                  <View key={t} style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.tagText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Animated.View>
        )}

        <Animated.View style={{ opacity: fadeIn, gap: 10 }}>
          <Pressable
            style={({ pressed }) => [styles.startBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.replace({ pathname: "/chat/[id]", params: { id: id! } }); }}
          >
            <MessageCircle size={18} color={colors.primaryForeground} />
            <Text style={[styles.startBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Start chatting</Text>
          </Pressable>
          <Pressable style={({ pressed }) => [styles.laterBtn, { opacity: pressed ? 0.6 : 1 }]} onPress={() => router.replace("/(tabs)")}>
            <Text style={[styles.laterBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Maybe later</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  radialGlow: { backgroundColor: "transparent", backgroundImage: "none" },
  inner: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  top: { alignItems: "center", gap: 20 },
  profilePair: { flexDirection: "row", alignItems: "center", gap: 0 },
  profileCircle: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  connectLine: { width: 30, height: 2, marginHorizontal: -4 },
  profileInitial: { fontSize: 16 },
  heading: { fontSize: 34, textAlign: "center", lineHeight: 40 },
  sub: { fontSize: 17, textAlign: "center" },
  profileCard: { borderRadius: 20, padding: 18, borderWidth: 1, flexDirection: "row", gap: 14 },
  cardAvatar: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  cardAvatarText: { fontSize: 22 },
  realName: { fontSize: 18 },
  realBio: { fontSize: 14, lineHeight: 20 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 11 },
  startBtn: { height: 52, borderRadius: 26, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  startBtnText: { fontSize: 16 },
  laterBtn: { height: 44, alignItems: "center", justifyContent: "center" },
  laterBtnText: { fontSize: 15 },
});
