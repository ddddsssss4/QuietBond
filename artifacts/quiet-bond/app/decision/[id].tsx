import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Heart, RefreshCw, X } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function DecisionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches, updateMatch } = useApp();
  const match = matches.find((m) => m.id === id);

  const handleLike = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (match?.status === "liked") {
      updateMatch(id!, { status: "mutual" });
      router.replace({ pathname: "/match-unlock/[id]", params: { id: id! } });
    } else {
      updateMatch(id!, { status: "liked" });
      router.back();
    }
  };

  const handlePass = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateMatch(id!, { status: "passed" });
    router.back();
  };

  const handleMore = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace({ pathname: "/ai-conversation/[id]", params: { id: id! } });
  };

  const score = match?.compatibilityScore ?? 0;
  const emotionalMatch = Math.round(score * 0.9 + Math.random() * 5);
  const valuesAlign = Math.round(score * 1.05);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>Your Decision</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 32) }]}>
        <View style={[styles.avatarWrap, { backgroundColor: `${colors.accent}18` }]}>
          <View style={[styles.avatar, { backgroundColor: `${colors.accent}33` }]}>
            <Text style={[styles.avatarText, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>#{match?.matchNumber ?? "?"}</Text>
          </View>
        </View>

        <View style={styles.scores}>
          <ScoreBar label="Compatibility" value={score} colors={colors} />
          <ScoreBar label="Emotional Match" value={emotionalMatch} colors={colors} />
          <ScoreBar label="Values Alignment" value={Math.min(valuesAlign, 99)} colors={colors} />
        </View>

        {match?.summary ? (
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>AI SUMMARY</Text>
            <Text style={[styles.summaryText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>{match.summary}</Text>
          </View>
        ) : null}

        {match?.tags && (
          <View style={styles.tags}>
            {match.tags.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.actions}>
          <Pressable style={({ pressed }) => [styles.actionBtn, styles.passBtn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]} onPress={handlePass}>
            <X size={22} color={colors.mutedForeground} />
            <Text style={[styles.actionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Pass</Text>
          </Pressable>

          <Pressable style={({ pressed }) => [styles.actionBtn, styles.moreBtn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]} onPress={handleMore}>
            <RefreshCw size={22} color={colors.foreground} />
            <Text style={[styles.actionLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>More talk</Text>
          </Pressable>

          <Pressable style={({ pressed }) => [styles.actionBtn, styles.likeBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]} onPress={handleLike}>
            <Heart size={22} color={colors.primaryForeground} />
            <Text style={[styles.actionLabel, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Like</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function ScoreBar({ label, value, colors }: { label: string; value: number; colors: ReturnType<typeof import("@/hooks/useColors").useColors> }) {
  return (
    <View style={styles.scoreRow}>
      <Text style={[styles.scoreLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{label}</Text>
      <View style={[styles.scoreTrack, { backgroundColor: colors.surfaceVariant }]}>
        <View style={[styles.scoreFill, { width: `${value}%`, backgroundColor: colors.accent }]} />
      </View>
      <Text style={[styles.scoreValue, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>{value}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  headerTitle: { fontSize: 16 },
  content: { flex: 1, paddingHorizontal: 24, gap: 20, justifyContent: "center" },
  avatarWrap: { alignSelf: "center", borderRadius: 60, padding: 8 },
  avatar: { width: 96, height: 96, borderRadius: 48, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 22 },
  scores: { gap: 12 },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  scoreLabel: { fontSize: 14, width: 130 },
  scoreTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  scoreFill: { height: "100%", borderRadius: 3 },
  scoreValue: { fontSize: 14, width: 40, textAlign: "right" },
  summaryCard: { borderRadius: 18, padding: 16, borderWidth: 1, gap: 6 },
  summaryLabel: { fontSize: 11, letterSpacing: 2 },
  summaryText: { fontSize: 15, lineHeight: 22 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12, borderWidth: 1 },
  tagText: { fontSize: 13 },
  actions: { flexDirection: "row", gap: 10, marginTop: 8 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 18, alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1 },
  passBtn: {},
  moreBtn: {},
  likeBtn: { borderWidth: 0 },
  actionLabel: { fontSize: 14 },
});
