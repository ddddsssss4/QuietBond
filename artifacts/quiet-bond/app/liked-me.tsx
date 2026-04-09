import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Check, MessageSquare, Mic, Sparkles, X } from "lucide-react-native";
import * as Haptics from "expo-haptics";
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
  const { fromUserId, fromUserName, fromUserAgentId, notificationId } =
    useLocalSearchParams<{
      fromUserId: string;
      fromUserName: string;
      fromUserAgentId: string;
      notificationId: string;
    }>();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pulseAnim = useRef(new Animated.Value(0.6)).current;

  const name = fromUserName ?? "Someone";
  const hasAgent = !!fromUserAgentId;
  const isMutual = match?.status === "mutual";

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.6, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  useEffect(() => {
    if (!fromUserId) {
      setError("Missing user info.");
      setLoading(false);
      return;
    }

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

  const handleAccept = async () => {
    if (!match || accepting) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAccepting(true);
    const res = await apiPost<{ success: boolean; isMutual: boolean }>(
      `/interactions/${match.id}/interest`,
      {}
    );
    if (res.data?.isMutual) {
      router.replace({ pathname: "/real-chat", params: { matchId: match.id } });
    } else {
      router.back();
    }
  };

  const handleOpenChat = () => {
    if (!match) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace({ pathname: "/real-chat", params: { matchId: match.id } });
  };

  const handleIgnore = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Ambient glow blobs */}
      <Animated.View
        style={[
          styles.glowBlob,
          styles.glowBlobRight,
          { backgroundColor: `${colors.accent}1A`, opacity: pulseAnim },
        ]}
      />
      <Animated.View
        style={[
          styles.glowBlob,
          styles.glowBlobLeft,
          { backgroundColor: "#7A9E871A", opacity: pulseAnim },
        ]}
      />

      {/* Card */}
      <View style={[styles.card, { backgroundColor: `${colors.surface}CC`, borderColor: `${colors.border}80` }]}>

        {/* Icon */}
        <View style={styles.iconWrap}>
          <Animated.View
            style={[
              styles.iconGlow,
              { backgroundColor: `${colors.accent}55`, opacity: pulseAnim },
            ]}
          />
          <View style={[styles.iconCircle, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <View style={[styles.iconOverlay, { backgroundColor: `${colors.accent}33` }]} />
            <Sparkles size={32} color={colors.accent} style={{ opacity: 0.85 }} />
          </View>
          {/* Badge */}
          <View style={[styles.badge, { backgroundColor: colors.background }]}>
            <View style={[styles.badgeInner, { backgroundColor: "#7A9E87" }]}>
              <Check size={12} color="#1A1714" strokeWidth={3} />
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
          {isMutual ? "It's a mutual match!" : "Someone liked your vibe"}
        </Text>

        {/* Subtitle */}
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {loading
            ? "Loading their profile…"
            : error
            ? error
            : isMutual
            ? `You and ${name} are both interested. Your real chat is now unlocked.`
            : `${name} listened to your AI persona and felt a connection. They'd like to get to know you better.`}
        </Text>

        {/* Buttons */}
        {loading ? (
          <ActivityIndicator color={colors.accent} style={{ marginTop: 8 }} />
        ) : error ? (
          <Pressable
            style={({ pressed }) => [
              styles.btnPrimary,
              { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={handleIgnore}
          >
            <Text style={[styles.btnPrimaryText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              Go Back
            </Text>
          </Pressable>
        ) : isMutual ? (
          <View style={styles.buttons}>
            <Pressable
              style={({ pressed }) => [
                styles.btnPrimary,
                { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={handleOpenChat}
            >
              <MessageSquare size={16} color={colors.primaryForeground} />
              <Text style={[styles.btnPrimaryText, { color: colors.primaryForeground, fontFamily: "Inter_500Medium" }]}>
                Open Real Chat
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.buttons}>
            {/* Talk to their AI */}
            {hasAgent && (
              <Pressable
                style={({ pressed }) => [
                  styles.btnPrimary,
                  { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={handleTalkToClone}
              >
                <Mic size={16} color={colors.primaryForeground} />
                <Text style={[styles.btnPrimaryText, { color: colors.primaryForeground, fontFamily: "Inter_500Medium" }]}>
                  Talk to their AI
                </Text>
              </Pressable>
            )}

            {/* Accept Match */}
            <Pressable
              style={({ pressed }) => [
                styles.btnSecondary,
                { backgroundColor: colors.surfaceVariant, opacity: accepting || pressed ? 0.75 : 1 },
              ]}
              onPress={handleAccept}
              disabled={accepting}
            >
              {accepting ? (
                <ActivityIndicator size="small" color="#7A9E87" />
              ) : (
                <Check size={16} color="#7A9E87" strokeWidth={2.5} />
              )}
              <Text style={[styles.btnSecondaryText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                {accepting ? "Accepting…" : "Accept Match"}
              </Text>
            </Pressable>

            {/* Ignore */}
            <Pressable
              style={({ pressed }) => [styles.btnGhost, { opacity: pressed ? 0.6 : 1 }]}
              onPress={handleIgnore}
            >
              <X size={14} color={colors.mutedForeground} />
              <Text style={[styles.btnGhostText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Ignore
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Safe-area spacer for bottom home bar */}
      <View style={{ height: insets.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },

  glowBlob: {
    position: "absolute",
    width: 256,
    height: 256,
    borderRadius: 128,
  },
  glowBlobRight: {
    top: "25%",
    right: -48,
  },
  glowBlobLeft: {
    bottom: "25%",
    left: -48,
  },

  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 32,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 0,
  },

  iconWrap: {
    width: 96,
    height: 96,
    marginBottom: 24,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  iconGlow: {
    position: "absolute",
    inset: 0,
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconOverlay: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
  },
  badge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 24,
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
    maxWidth: 280,
  },

  buttons: {
    width: "100%",
    gap: 12,
    alignItems: "center",
  },

  btnPrimary: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnPrimaryText: {
    fontSize: 15,
  },

  btnSecondary: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnSecondaryText: {
    fontSize: 15,
  },

  btnGhost: {
    width: "100%",
    height: 48,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  btnGhostText: {
    fontSize: 14,
  },
});
