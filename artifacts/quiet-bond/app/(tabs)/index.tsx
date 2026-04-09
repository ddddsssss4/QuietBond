import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Sparkles } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp, timeAgo, type Match, type Interaction } from "@/contexts/AppContext";
import { apiGet } from "@/lib/api";

interface ApiMatch {
  id: string;
  matchedUserId: string;
  compatibilityScore: number;
  status: string;
  createdAt: string;
  matchedUser: { id: string; firstName: string | null; agentId: string | null } | null;
}

interface ApiInteraction {
  id: string;
  type: string;
  fromUser: { id: string; firstName: string | null } | null;
  createdAt: string;
}

interface ApiNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  read: boolean;
  createdAt: string;
  fromUser?: { id: string; firstName: string | null; agentId: string | null } | null;
}

function MatchCard({ match, index }: { match: Match; index: number }) {
  const colors = useColors();
  const isTalking = match.status === "talking";
  const isEnded = match.status === "ended";
  const isMutual = match.status === "mutual";

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isMutual) {
      router.push({ pathname: "/real-chat", params: { matchId: match.id } });
    } else {
      router.push({ pathname: "/ai-chat", params: { matchId: match.id } });
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: `${colors.border}55`, opacity: isEnded ? (pressed ? 0.5 : 0.65) : pressed ? 0.85 : 1 },
      ]}
      onPress={handlePress}
    >
      {(isTalking || isMutual) && (
        <View style={[styles.cardGlow, { backgroundColor: `${colors.accent}12` }]} />
      )}

      <View style={styles.cardHeader}>
        <Text style={[styles.cardMatchNum, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
          Match #{String(index + 1).padStart(2, "0")}
        </Text>
        <View style={[styles.scoreBadge, { backgroundColor: `${colors.background}88` }]}>
          {(isTalking || isMutual) && <Sparkles size={10} color={colors.accent} />}
          <Text style={[styles.scoreText, { color: isTalking || isMutual ? colors.accent : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
            {match.compatibilityScore}% Match
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={[styles.avatar, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
          <View style={[styles.avatarInner, { backgroundColor: `${isTalking || isMutual ? colors.accent : colors.mutedForeground}22` }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardStatus, { color: isEnded ? colors.mutedForeground : colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            {isMutual ? "Mutual Match!" : isTalking ? "You're chatting now" : isEnded ? "Ended" : "New match"}
          </Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {isMutual ? "Tap to start real chat" : isTalking ? "You're talking to their AI clone" : isEnded ? "Tap to review" : "Tap to talk to their AI clone"}
          </Text>
        </View>
      </View>

      <View style={styles.tags}>
        {(match.tags ?? []).slice(0, 2).map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.background }]}>
            <Text style={[styles.tagText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{tag}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

function InteractionRow({ item }: { item: Interaction }) {
  const colors = useColors();
  const isMutual = item.type === "mutual";

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.fromUserId) {
      router.push({
        pathname: "/liked-me",
        params: {
          fromUserId: item.fromUserId,
          fromUserName: item.fromUserName ?? "Someone",
          fromUserAgentId: item.fromUserAgentId ?? "",
          notificationId: item.id,
        },
      });
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.interactionRow,
        { backgroundColor: colors.background, borderColor: colors.surface, opacity: pressed ? 0.8 : 1 },
      ]}
      onPress={handlePress}
    >
      <View style={styles.interactionLeft}>
        <View style={styles.interactionAvatarWrap}>
          <View style={[styles.interactionAvatar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {!isMutual && <Sparkles size={20} color={colors.accent} />}
            {isMutual && <View style={[styles.mutualAvatarFill, { backgroundColor: `${colors.accent}33` }]} />}
          </View>
          <View style={[styles.interactionDot, { backgroundColor: isMutual ? "#7A9E87" : colors.accent, borderColor: colors.background }]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.interactionTitle, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>{item.title}</Text>
          <Text style={[styles.interactionSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{item.subtitle}</Text>
        </View>
      </View>
      <Text style={[styles.interactionTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{item.timeAgo}</Text>
    </Pressable>
  );
}

export default function MatchDashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
  const [matches, setMatches] = useState<Match[]>([]);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const [matchRes, interactionRes] = await Promise.all([
      apiGet<{ matches: ApiMatch[] }>("/matches"),
      apiGet<{ interactions: ApiInteraction[]; notifications: ApiNotification[] }>("/interactions"),
    ]);

    if (matchRes.data?.matches) {
      const mapped: Match[] = matchRes.data.matches.map((m, i) => ({
        id: m.id,
        matchedUserId: m.matchedUserId,
        matchNumber: i + 1,
        compatibilityScore: m.compatibilityScore,
        tags: [],
        status: m.status as Match["status"],
        matchedUser: m.matchedUser,
      }));
      setMatches(mapped);
    }

    const allInteractions: Interaction[] = [];

    if (interactionRes.data?.notifications) {
      for (const n of interactionRes.data.notifications) {
        allInteractions.push({
          id: n.id,
          type: n.type as "liked" | "mutual",
          title: n.title,
          subtitle: n.body ?? "",
          timeAgo: timeAgo(n.createdAt),
          read: n.read,
          fromUserId: n.fromUser?.id,
          fromUserName: n.fromUser?.firstName ?? undefined,
          fromUserAgentId: n.fromUser?.agentId ?? null,
        });
      }
    }

    setInteractions(allInteractions);
  }, []);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 8);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 100);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
          Quiet Bond
        </Text>
        <View style={[styles.headerAvatar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.headerAvatarText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
            {user?.name?.[0]?.toUpperCase() ?? "Q"}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: bottomPad }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              Talk to Their AI Clone
            </Text>
            <Text style={[styles.sectionLink, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
              {matches.length} matches
            </Text>
          </View>

          {matches.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                No matches yet. Check back soon!
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cardsScroll}
              decelerationRate="fast"
              snapToInterval={280}
              snapToAlignment="start"
            >
              {matches.map((m, i) => <MatchCard key={m.id} match={m} index={i} />)}
            </ScrollView>
          )}

          <View style={[styles.sectionHeader, { marginTop: 8 }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              New Interactions
            </Text>
          </View>

          {interactions.length === 0 ? (
            <View style={styles.interactionsList}>
              <View style={[styles.emptyCard, { backgroundColor: colors.background, borderColor: colors.surface }]}>
                <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  No interactions yet. People will appear here when they talk to your AI clone.
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.interactionsList}>
              {interactions.map((item) => <InteractionRow key={item.id} item={item} />)}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 24, paddingBottom: 8,
  },
  title: { fontSize: 26, fontStyle: "italic" },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  headerAvatarText: { fontSize: 16 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, marginTop: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 17 },
  sectionLink: { fontSize: 12 },
  cardsScroll: { paddingHorizontal: 24, gap: 14 },
  card: { width: 264, borderRadius: 20, padding: 20, borderWidth: 1, overflow: "hidden", position: "relative" },
  cardGlow: { position: "absolute", top: 0, right: 0, width: 96, height: 96, borderBottomLeftRadius: 100 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16, zIndex: 1 },
  cardMatchNum: { fontSize: 13 },
  scoreBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  scoreText: { fontSize: 11 },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 20, zIndex: 1 },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  avatarInner: { width: 44, height: 44, borderRadius: 22 },
  cardStatus: { fontSize: 18, lineHeight: 24, marginBottom: 3 },
  cardSub: { fontSize: 12, lineHeight: 17 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, zIndex: 1 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  tagText: { fontSize: 11 },
  interactionsList: { paddingHorizontal: 20, gap: 10 },
  interactionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 20, borderWidth: 1 },
  interactionLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  interactionAvatarWrap: { position: "relative" },
  interactionAvatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  mutualAvatarFill: { width: "100%", height: "100%" },
  interactionDot: { position: "absolute", bottom: -2, right: -2, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  interactionTitle: { fontSize: 14, marginBottom: 2 },
  interactionSub: { fontSize: 12, lineHeight: 17 },
  interactionTime: { fontSize: 12, marginLeft: 8 },
  emptyCard: { marginHorizontal: 20, borderRadius: 20, borderWidth: 1, padding: 24, alignItems: "center" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
});
