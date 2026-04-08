import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, MessageCircle, RefreshCw, Shield, Trash2 } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

export default function AISettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { resetOnboarding } = useApp();
  const [notifications, setNotifications] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [privacy, setPrivacy] = useState(true);

  const handleDeleteVoice = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert("Delete voice clone?", "This will remove your recorded voice from the AI persona. Your AI will use a default voice.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setVoiceEnabled(false) },
    ]);
  };

  const Row = ({ icon, label, sub, right, onPress, destructive }: { icon: React.ReactNode; label: string; sub?: string; right?: React.ReactNode; onPress?: () => void; destructive?: boolean }) => (
    <Pressable style={({ pressed }) => [styles.row, { opacity: pressed ? 0.75 : 1 }]} onPress={onPress}>
      <View style={[styles.rowIcon, { backgroundColor: destructive ? `${colors.destructive}18` : colors.surfaceVariant }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: destructive ? colors.destructive : colors.foreground, fontFamily: "Inter_500Medium" }]}>{label}</Text>
        {sub && <Text style={[styles.rowSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{sub}</Text>}
      </View>
      {right ?? <ChevronRight size={16} color={colors.mutedForeground} />}
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>AI Control</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Manage how your persona represents you</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>PERSONA</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Row icon={<RefreshCw size={16} color={colors.foreground} />} label="Edit personality inputs" sub="Update your values and preferences" onPress={() => router.push("/quiz")} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Row icon={<RefreshCw size={16} color={colors.accent} />} label="Retrain your AI" sub="Rebuild the persona from scratch" onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push("/ai-creation"); }} />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>VOICE</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Row
            icon={<Trash2 size={16} color={colors.destructive} />}
            label="Delete voice clone"
            sub="Remove your voice from the AI"
            destructive
            onPress={handleDeleteVoice}
          />
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>PREFERENCES</Text>
        <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Row
            icon={<Shield size={16} color={colors.foreground} />}
            label="Privacy mode"
            sub="Only let matches you like see your AI"
            right={<Switch value={privacy} onValueChange={setPrivacy} trackColor={{ false: colors.border, true: colors.accent }} thumbColor="#F7F5F2" />}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Row
            icon={<MessageCircle size={16} color={colors.foreground} />}
            label="Notifications"
            sub="Alerts for AI matches and interests"
            right={<Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: colors.border, true: colors.accent }} thumbColor="#F7F5F2" />}
          />
        </View>

        <Pressable style={[styles.link, { borderColor: colors.border }]} onPress={() => router.push("/(tabs)/conversations")}>
          <Text style={[styles.linkText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>View all AI conversations</Text>
          <ChevronRight size={16} color={colors.accent} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 26 },
  headerSub: { fontSize: 13 },
  content: { paddingHorizontal: 20, gap: 8 },
  sectionLabel: { fontSize: 11, letterSpacing: 2, marginTop: 12, marginBottom: 2 },
  group: { borderRadius: 20, overflow: "hidden", borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 18, paddingVertical: 16 },
  rowIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowLabel: { fontSize: 15, marginBottom: 1 },
  rowSub: { fontSize: 12 },
  divider: { height: 1, marginLeft: 68 },
  link: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 16, borderRadius: 16, borderWidth: 1, marginTop: 8 },
  linkText: { fontSize: 15 },
});
