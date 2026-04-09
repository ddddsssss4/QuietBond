import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Edit2, Play, Settings, Sparkles, Volume2 } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/lib/auth";
import { apiGet } from "@/lib/api";

const WAVEFORM_HEIGHTS = [8, 14, 6, 18, 10, 20, 8, 16, 12, 20, 6, 14, 18, 10, 16, 8, 14, 20, 10, 16];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, resetOnboarding } = useApp();
  const { logout } = useAuth();
  const [agentId, setAgentId] = useState<string | null>(null);
  const waveAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    apiGet<{ agentId: string | null }>("/elevenlabs/status").then((res) => {
      if (res.data?.agentId) setAgentId(res.data.agentId);
    });
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, { toValue: 1.15, duration: 900, useNativeDriver: true }),
        Animated.timing(waveAnim, { toValue: 0.85, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [waveAnim]);

  const quizAnswers = useMemo<Record<string, unknown>>(() => {
    if (!user?.personality) return {};
    try { return JSON.parse(user.personality) as Record<string, unknown>; }
    catch { return {}; }
  }, [user?.personality]);

  const lifestyle = typeof quizAnswers.lifestyle === "string" ? quizAnswers.lifestyle : null;
  const hobbies = typeof quizAnswers.hobbies === "string" ? quizAnswers.hobbies : null;
  const rawValues = Array.isArray(quizAnswers.values) ? quizAnswers.values as string[] : (user?.values ?? []);
  const partnerTraits = Array.isArray(quizAnswers.partnerTraits) ? quizAnswers.partnerTraits as string[] : [];

  const personalityTags: string[] = useMemo(() => {
    const tags: string[] = [];
    if (lifestyle) tags.push(lifestyle);
    partnerTraits.slice(0, 3).forEach((t) => tags.push(t));
    return tags;
  }, [lifestyle, partnerTraits]);

  const aiPersonaText = useMemo(() => {
    const parts: string[] = [];
    if (lifestyle) parts.push(`as ${lifestyle.toLowerCase()}`);
    if (rawValues.length > 0) parts.push(`with a deep focus on ${rawValues.slice(0, 2).join(" and ").toLowerCase()}`);
    const base = parts.length > 0
      ? `Your AI represents you ${parts.join(", ")}. It prioritizes meaningful conversations over small talk.`
      : "Your AI represents you authentically and prioritizes meaningful, deep conversations.";
    return base;
  }, [lifestyle, rawValues]);

  const tagline = useMemo(() => {
    if (hobbies) return hobbies;
    if (lifestyle) return lifestyle;
    return null;
  }, [hobbies, lifestyle]);

  const bio = useMemo(() => {
    if (user?.lookingFor) return `Looking for ${user.lookingFor.toLowerCase()} who value the same things.`;
    return "Looking for someone who appreciates quiet moments as much as shared adventures.";
  }, [user?.lookingFor]);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    resetOnboarding();
    await logout();
    router.replace("/onboarding");
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const name = user?.name ?? "You";
  const age = user?.age ? `, ${user.age}` : "";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header row */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={{ width: 36 }} />
        <View style={{ flex: 1 }} />
        <Pressable
          hitSlop={12}
          onPress={() => router.push("/ai-creation")}
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Edit2 size={18} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 40 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar + identity */}
        <View style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: `${colors.accent}28`, borderColor: colors.surface }]}>
            <Text style={[styles.avatarInitial, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
              {name[0]?.toUpperCase() ?? "Q"}
            </Text>
          </View>

          <Text style={[styles.nameAge, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            {name}{age}
          </Text>

          {tagline ? (
            <Text style={[styles.tagline, { color: colors.accent, fontFamily: "Inter_400Regular" }]}>
              {tagline}
            </Text>
          ) : null}

          <Text style={[styles.bio, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {bio}
          </Text>
        </View>

        {/* AI Persona card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
          {/* Accent glow corner */}
          <View style={[styles.cardGlow, { backgroundColor: `${colors.accent}0D` }]} />

          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Sparkles size={14} color={colors.accent} />
              <Text style={[styles.cardLabel, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                YOUR AI PERSONA
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.configBtn,
                { backgroundColor: colors.surfaceVariant, opacity: pressed ? 0.7 : 1 },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/ai-creation");
              }}
            >
              <Settings size={12} color={colors.mutedForeground} />
              <Text style={[styles.configBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Config
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.aiPersonaText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {aiPersonaText}
          </Text>

          {/* Waveform player */}
          <View style={[styles.player, { backgroundColor: `${colors.background}80` }]}>
            <Pressable style={[styles.playBtn, { backgroundColor: colors.surfaceVariant }]}>
              <Play size={13} color={colors.foreground} fill={colors.foreground} />
            </Pressable>
            <View style={styles.waveform}>
              {WAVEFORM_HEIGHTS.map((h, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.bar,
                    {
                      backgroundColor: colors.accent,
                      height: h,
                      transform: [{ scaleY: i % 3 === 0 ? waveAnim : 1 }],
                      opacity: 0.65,
                    },
                  ]}
                />
              ))}
            </View>
            <Volume2 size={15} color={colors.mutedForeground} />
          </View>
        </View>

        {/* Personality card */}
        {personalityTags.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              PERSONALITY
            </Text>
            <View style={styles.chips}>
              {personalityTags.map((tag) => (
                <View key={tag} style={[styles.chip, { backgroundColor: colors.surfaceVariant }]}>
                  <Text style={[styles.chipText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Core Values card */}
        {rawValues.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              CORE VALUES
            </Text>
            <View style={styles.chips}>
              {rawValues.map((v) => (
                <View
                  key={v}
                  style={[
                    styles.chip,
                    { backgroundColor: colors.background, borderWidth: 1, borderColor: `${colors.accent}4D` },
                  ]}
                >
                  <Text style={[styles.chipText, { color: colors.accent, fontFamily: "Inter_400Regular" }]}>
                    {v}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Sign out */}
        <Pressable
          style={({ pressed }) => [
            styles.signOutBtn,
            { borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={handleLogout}
        >
          <Text style={[styles.signOutText, { color: "#9C5F5F", fontFamily: "Inter_400Regular" }]}>
            Sign Out
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    gap: 16,
  },

  identity: {
    alignItems: "center",
    paddingBottom: 8,
    gap: 6,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarInitial: { fontSize: 44 },
  nameAge: { fontSize: 30, lineHeight: 36 },
  tagline: { fontSize: 13, marginTop: 2 },
  bio: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
    marginTop: 4,
  },

  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 14,
    overflow: "hidden",
    position: "relative",
  },
  cardGlow: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 96,
    height: 96,
    borderBottomLeftRadius: 100,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardLabel: {
    fontSize: 11,
    letterSpacing: 1,
  },
  configBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  configBtnText: { fontSize: 12 },

  aiPersonaText: { fontSize: 13, lineHeight: 20 },

  player: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  waveform: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    height: 24,
  },
  bar: {
    flex: 1,
    borderRadius: 3,
  },

  sectionLabel: {
    fontSize: 10,
    letterSpacing: 1.2,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipText: { fontSize: 12 },

  signOutBtn: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  signOutText: { fontSize: 14 },
});
