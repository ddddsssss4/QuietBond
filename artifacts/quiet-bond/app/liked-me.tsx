import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Heart, MessageCircle, Mic, Sparkles } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useColors } from "@/hooks/useColors";
import { apiGet, apiPost } from "@/lib/api";

interface MatchData {
  id: string;
  compatibilityScore: number;
  status: string;
  matchedUser: { id: string; firstName: string | null; agentId: string | null } | null;
}

export default function LikedMeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { fromUserId, fromUserName, fromUserAgentId, notificationId } = useLocalSearchParams<{
    fromUserId: string;
    fromUserName: string;
    fromUserAgentId: string;
    notificationId: string;
  }>();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const name = fromUserName ?? "Someone";
  const hasAgent = !!fromUserAgentId;
  const isMutual = match?.status === "mutual";

  useEffect(() => {
    if (!fromUserId) { setError("Missing user info."); setLoading(false); return; }

    if (notificationId) {
      apiPost(`/notifications/${notificationId}/read`, {}).catch(() => {});
    }

    apiGet<{ match: MatchData }>(`/matches/for-user/${fromUserId}`).then((res) => {
      if (res.data?.match) {
        setMatch(res.data.match);
      } else {
        setError(res.error ?? "Could not load profile.");
      }
      setLoading(false);
    });
  }, [fromUserId, notificationId]);

  const handleTalkToClone = () => {
    if (!match) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/ai-chat", params: { matchId: match.id } });
  };

  const handleOpenChat = () => {
    if (!match) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/real-chat", params: { matchId: match.id } });
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["rgba(167,138,127,0.08)", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.45 }}
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
          New Interaction
        </Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={[styles.errorText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {error}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.back()}
          >
            <Text style={[{ color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 14 }]}>Go Back</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.body, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 24 : 32) }]}>
          {/* Profile card */}
          <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Glow effect */}
            <View style={[styles.cardGlow, { backgroundColor: `${colors.accent}10` }]} />

            <View style={styles.profileTop}>
              {/* Avatar */}
              <View style={[styles.avatar, { backgroundColor: `${colors.accent}22`, borderColor: `${colors.accent}44` }]}>
                <Text style={[styles.avatarInitial, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
                  {name[0]?.toUpperCase() ?? "?"}
                </Text>
              </View>

              {/* Name + badge */}
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
                  {name}
                </Text>
                {isMutual ? (
                  <View style={[styles.statusBadge, { backgroundColor: "#1E3A2A", borderColor: "#2D5C40" }]}>
                    <Heart size={11} color="#7A9E87" fill="#7A9E87" />
                    <Text style={[styles.badgeText, { color: "#7A9E87", fontFamily: "Inter_500Medium" }]}>
                      Mutual Match
                    </Text>
                  </View>
                ) : (
                  <View style={[styles.statusBadge, { backgroundColor: `${colors.accent}18`, borderColor: `${colors.accent}44` }]}>
                    <Sparkles size={11} color={colors.accent} />
                    <Text style={[styles.badgeText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
                      Liked your vibe
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Compatibility score */}
            {match && (
              <View style={[styles.scoreRow, { borderTopColor: colors.border }]}>
                <Sparkles size={14} color={colors.accent} />
                <Text style={[styles.scoreLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  Compatibility Score
                </Text>
                <Text style={[styles.scoreValue, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
                  {match.compatibilityScore}%
                </Text>
              </View>
            )}

            {/* Context copy */}
            <Text style={[styles.contextText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {isMutual
                ? `You and ${name} are both interested in each other. Your real chat is now unlocked.`
                : `${name} talked to your AI clone and felt a connection. Talk to their AI clone to see if you feel the same.`}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            {isMutual ? (
              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={handleOpenChat}
              >
                <MessageCircle size={20} color={colors.primaryForeground} />
                <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                  Open Real Chat
                </Text>
              </Pressable>
            ) : (
              <>
                {hasAgent ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={handleTalkToClone}
                  >
                    <Mic size={20} color={colors.primaryForeground} />
                    <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                      Talk to {name}'s AI Clone
                    </Text>
                  </Pressable>
                ) : (
                  <View style={[styles.noAgentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.noAgentText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      {name} hasn't created their AI clone yet. Check back soon.
                    </Text>
                  </View>
                )}

                <Pressable
                  style={({ pressed }) => [
                    styles.ghostBtn,
                    { borderColor: colors.border, backgroundColor: colors.surface, opacity: pressed ? 0.8 : 1 },
                  ]}
                  onPress={() => router.back()}
                >
                  <Text style={[styles.ghostBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Decide later
                  </Text>
                </Pressable>
              </>
            )}
          </View>

          {/* Footer note */}
          {!isMutual && (
            <Text style={[styles.footerNote, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              If you both press "I'm interested" after talking to each other's AI clone, real chat unlocks automatically.
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 15 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 32 },
  errorText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, borderWidth: 1 },

  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
    gap: 20,
  },

  profileCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    gap: 16,
    overflow: "hidden",
    position: "relative",
  },
  cardGlow: {
    position: "absolute",
    top: 0, right: 0,
    width: 140, height: 140,
    borderBottomLeftRadius: 120,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    borderWidth: 2,
    alignItems: "center", justifyContent: "center",
  },
  avatarInitial: { fontSize: 30 },
  profileInfo: { flex: 1, gap: 8 },
  profileName: { fontSize: 26, lineHeight: 30 },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 20, borderWidth: 1,
    alignSelf: "flex-start",
  },
  badgeText: { fontSize: 11, letterSpacing: 0.3 },

  scoreRow: {
    flexDirection: "row", alignItems: "center", gap: 8,
    borderTopWidth: 1, paddingTop: 16,
  },
  scoreLabel: { flex: 1, fontSize: 13 },
  scoreValue: { fontSize: 16 },

  contextText: { fontSize: 14, lineHeight: 22 },

  actions: { gap: 12 },

  primaryBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, height: 56, borderRadius: 28,
  },
  primaryBtnText: { fontSize: 16 },

  ghostBtn: {
    height: 48, borderRadius: 24, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  ghostBtnText: { fontSize: 14 },

  noAgentCard: {
    borderRadius: 20, borderWidth: 1,
    padding: 20, alignItems: "center",
  },
  noAgentText: { fontSize: 14, textAlign: "center", lineHeight: 21 },

  footerNote: {
    fontSize: 12, textAlign: "center", lineHeight: 18,
    paddingHorizontal: 8,
  },
});
