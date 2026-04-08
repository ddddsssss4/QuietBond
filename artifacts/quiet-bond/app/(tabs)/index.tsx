import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, Settings } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp, Match } from "@/contexts/AppContext";

function MatchCard({ match }: { match: Match }) {
  const colors = useColors();
  const hasNotification = match.status === "liked";

  return (
    <Pressable
      style={({ pressed }) => [styles.matchCard, { backgroundColor: colors.surface, borderColor: hasNotification ? `${colors.accent}66` : colors.border, opacity: pressed ? 0.88 : 1 }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (match.status === "mutual") {
          router.push({ pathname: "/chat/[id]", params: { id: match.id } });
        } else if (match.aiConversationDone) {
          router.push({ pathname: "/decision/[id]", params: { id: match.id } });
        } else {
          router.push({ pathname: "/ai-conversation/[id]", params: { id: match.id } });
        }
      }}
    >
      <View style={styles.matchCardTop}>
        <View style={[styles.avatar, { backgroundColor: `${colors.accent}22` }]}>
          <Text style={[styles.avatarLabel, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
            {match.matchNumber}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.matchTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>Match #{match.matchNumber}</Text>
          <View style={styles.scoreRow}>
            <View style={[styles.scoreDot, { backgroundColor: match.compatibilityScore >= 80 ? "#7A9E87" : colors.accent }]} />
            <Text style={[styles.scoreText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{match.compatibilityScore}% compatible</Text>
          </View>
        </View>
        {hasNotification && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Text style={[styles.badgeText, { fontFamily: "Inter_600SemiBold" }]}>!</Text>
          </View>
        )}
      </View>

      <View style={styles.tags}>
        {match.tags.map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}>
            <Text style={[styles.tagText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{tag}</Text>
          </View>
        ))}
      </View>

      <View style={styles.matchCardFooter}>
        <Text style={[styles.statusText, { color: match.status === "mutual" ? "#7A9E87" : colors.accent, fontFamily: "Inter_500Medium" }]}>
          {match.status === "mutual" ? "Match unlocked — start chatting" :
           match.aiConversationDone ? "AI conversation ready to review" :
           match.status === "liked" ? "Someone liked your vibe" :
           "AI is talking…"}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matches, notifications, user } = useApp();

  const active = matches.filter((m) => m.status !== "passed");
  const newAI = matches.filter((m) => !m.aiConversationDone && m.status === "new");
  const ready = matches.filter((m) => m.aiConversationDone && m.status !== "mutual");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Good evening{user?.name ? `, ${user.name}` : ""}</Text>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Quiet Bond</Text>
        </View>
        <View style={styles.headerActions}>
          {notifications.length > 0 && (
            <Pressable onPress={() => router.push("/notification")} hitSlop={10}>
              <View>
                <Bell size={22} color={colors.mutedForeground} />
                <View style={[styles.notifDot, { backgroundColor: colors.accent }]} />
              </View>
            </Pressable>
          )}
          <Pressable onPress={() => {}} hitSlop={10}>
            <Settings size={22} color={colors.mutedForeground} />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90) }]}>
        {ready.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>READY TO REVIEW</Text>
            {ready.map((m) => <MatchCard key={m.id} match={m} />)}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>YOUR MATCHES</Text>
          {active.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Your AI is finding people who match your values.</Text>
            </View>
          ) : (
            active.map((m) => <MatchCard key={m.id} match={m} />)
          )}
        </View>

        {newAI.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>AI CONVERSATIONS IN PROGRESS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {newAI.map((m) => (
                <View key={m.id} style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={[styles.miniAvatar, { backgroundColor: `${colors.accent}22` }]}>
                    <Text style={[styles.miniAvatarText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>{m.matchNumber}</Text>
                  </View>
                  <Text style={[styles.miniLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Talking…</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 24, paddingBottom: 16 },
  greeting: { fontSize: 13 },
  headerTitle: { fontSize: 28 },
  headerActions: { flexDirection: "row", gap: 16, paddingTop: 6 },
  notifDot: { position: "absolute", top: 0, right: 0, width: 8, height: 8, borderRadius: 4 },
  content: { paddingHorizontal: 20, gap: 8 },
  section: { gap: 10, marginBottom: 8 },
  sectionTitle: { fontSize: 11, letterSpacing: 2, marginBottom: 4 },
  matchCard: { borderRadius: 20, padding: 18, borderWidth: 1, gap: 12, marginBottom: 4 },
  matchCardTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  avatarLabel: { fontSize: 16 },
  matchTitle: { fontSize: 16, marginBottom: 2 },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  scoreDot: { width: 6, height: 6, borderRadius: 3 },
  scoreText: { fontSize: 13 },
  badge: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  badgeText: { color: "#1A1714", fontSize: 12 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  tagText: { fontSize: 12 },
  matchCardFooter: {},
  statusText: { fontSize: 13 },
  emptyState: { borderRadius: 20, borderWidth: 1, padding: 24, alignItems: "center" },
  emptyText: { fontSize: 15, textAlign: "center" },
  miniCard: { borderRadius: 16, padding: 14, borderWidth: 1, alignItems: "center", gap: 8, width: 100 },
  miniAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  miniAvatarText: { fontSize: 14 },
  miniLabel: { fontSize: 12 },
});
