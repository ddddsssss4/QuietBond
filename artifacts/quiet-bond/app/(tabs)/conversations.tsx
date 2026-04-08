import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageCircle, Radio } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function ConversationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matches, messages } = useApp();

  const aiConvos = matches.filter((m) => m.aiConversationDone && m.status !== "mutual" && m.status !== "passed");
  const realChats = matches.filter((m) => m.status === "mutual");

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Conversations</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 90) }]}>
        {realChats.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>REAL CONNECTIONS</Text>
            {realChats.map((m) => {
              const msgs = messages[m.id] ?? [];
              const last = msgs[msgs.length - 1];
              return (
                <Pressable
                  key={m.id}
                  style={({ pressed }) => [styles.chatRow, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push({ pathname: "/chat/[id]", params: { id: m.id } }); }}
                >
                  <View style={[styles.avatar, { backgroundColor: `${colors.accent}33` }]}>
                    <Text style={[styles.avatarText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>{m.realName?.[0] ?? "?"}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.chatName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>{m.realName ?? `Match #${m.matchNumber}`}</Text>
                    <Text style={[styles.chatPreview, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                      {last ? last.text : "Say something thoughtful…"}
                    </Text>
                  </View>
                  <View style={[styles.unlockBadge, { backgroundColor: `${colors.accent}22` }]}>
                    <Text style={[styles.unlockBadgeText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>Chat</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>AI CONVERSATIONS</Text>
          {aiConvos.length === 0 ? (
            <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Radio size={24} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Your AI is having conversations on your behalf.</Text>
            </View>
          ) : (
            aiConvos.map((m) => (
              <Pressable
                key={m.id}
                style={({ pressed }) => [styles.chatRow, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push({ pathname: "/ai-conversation/[id]", params: { id: m.id } }); }}
              >
                <View style={[styles.avatar, { backgroundColor: `${colors.accent}18` }]}>
                  <Radio size={18} color={colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.chatName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>Match #{m.matchNumber}</Text>
                  <Text style={[styles.chatPreview, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                    {m.summary ?? "AI conversation in progress…"}
                  </Text>
                </View>
                <Text style={[styles.scoreLabel, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>{m.compatibilityScore}%</Text>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  headerTitle: { fontSize: 28 },
  content: { paddingHorizontal: 20, gap: 8 },
  section: { gap: 8, marginBottom: 8 },
  sectionLabel: { fontSize: 11, letterSpacing: 2, marginBottom: 4 },
  chatRow: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 2 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 18 },
  chatName: { fontSize: 16, marginBottom: 2 },
  chatPreview: { fontSize: 13 },
  unlockBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  unlockBadgeText: { fontSize: 12 },
  scoreLabel: { fontSize: 15 },
  empty: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 15, textAlign: "center" },
});
