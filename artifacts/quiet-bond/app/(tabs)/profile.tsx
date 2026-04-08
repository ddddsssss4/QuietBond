import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Edit3, Play, Settings, ChevronRight } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, resetOnboarding } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Profile</Text>
        <Pressable hitSlop={10} onPress={() => router.push("/ai-settings")}>
          <Settings size={22} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90) }]}>
        <View style={styles.profileTop}>
          <View style={[styles.bigAvatar, { backgroundColor: `${colors.accent}22` }]}>
            <Text style={[styles.bigAvatarText, { color: colors.accent, fontFamily: "PlayfairDisplay_600SemiBold" }]}>{user?.name?.[0] ?? "Q"}</Text>
          </View>
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text style={[styles.name, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>{user?.name ?? "Your Name"}</Text>
            <Text style={[styles.ageLine, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{user?.age ? `${user.age} years old` : ""}{user?.gender ? ` · ${user.gender}` : ""}</Text>
          </View>
          <Pressable style={[styles.editBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} hitSlop={8}>
            <Edit3 size={14} color={colors.mutedForeground} />
            <Text style={[styles.editBtnText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>Edit Profile</Text>
          </Pressable>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardLabel, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>AI PERSONA</Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Represents you in early conversations</Text>
          </View>
          <Text style={[styles.cardBody, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {user ? `Your AI reflects your ${(user.values ?? []).slice(0, 2).join(" and ")} values, and speaks in your communication style.` : "Complete onboarding to create your AI persona."}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>YOUR VOICE</Text>
          <View style={[styles.voiceBar, { backgroundColor: colors.surfaceVariant }]}>
            <Pressable style={[styles.playBtn, { backgroundColor: colors.accent }]} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
              <Play size={14} color={colors.primaryForeground} />
            </Pressable>
            <View style={styles.waveform}>
              {Array.from({ length: 20 }).map((_, i) => (
                <View key={i} style={[styles.waveBar, { backgroundColor: `${colors.accent}55`, height: 4 + Math.sin(i * 0.7) * 6 }]} />
              ))}
            </View>
            <Text style={[styles.voiceDur, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>0:12</Text>
          </View>
        </View>

        {user?.values && user.values.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>VALUES</Text>
            <View style={styles.tags}>
              {user.values.map((v) => (
                <View key={v} style={[styles.tag, { backgroundColor: colors.surfaceVariant }]}>
                  <Text style={[styles.tagText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <Pressable
          style={[styles.card, styles.dangerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); resetOnboarding(); router.replace("/onboarding"); }}
        >
          <Text style={[styles.dangerText, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>Reset Profile & Restart</Text>
          <ChevronRight size={16} color={colors.destructive} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28 },
  content: { paddingHorizontal: 20, gap: 12 },
  profileTop: { alignItems: "center", paddingVertical: 24, gap: 10 },
  bigAvatar: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center" },
  bigAvatarText: { fontSize: 36 },
  name: { fontSize: 26 },
  ageLine: { fontSize: 15 },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, borderWidth: 1, marginTop: 4 },
  editBtnText: { fontSize: 13 },
  card: { borderRadius: 20, padding: 18, borderWidth: 1, gap: 10 },
  cardHeader: { gap: 2 },
  cardLabel: { fontSize: 11, letterSpacing: 2 },
  cardSub: { fontSize: 12 },
  cardBody: { fontSize: 15, lineHeight: 22 },
  voiceBar: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 12, padding: 12 },
  playBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  waveform: { flex: 1, flexDirection: "row", alignItems: "center", gap: 2 },
  waveBar: { width: 3, borderRadius: 2 },
  voiceDur: { fontSize: 12 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
  tagText: { fontSize: 14 },
  dangerCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dangerText: { fontSize: 15 },
});
