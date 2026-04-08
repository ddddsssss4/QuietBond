import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Pause, Play, RefreshCw, Sparkles } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

const TRANSCRIPT = [
  { speaker: "them", text: "I've been thinking a lot about what stability actually means. Not just financial — emotional stability too." },
  { speaker: "you", text: "That resonates. I think real stability is when you're not afraid of honest conversation." },
  { speaker: "them", text: "Exactly. The people who can sit with discomfort without running — those are the ones worth knowing." },
  { speaker: "you", text: "What does a meaningful relationship look like to you?" },
  { speaker: "them", text: "Someone who grows alongside you. Not someone who holds you in place." },
];

export default function AIConversationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches } = useApp();
  const match = matches.find((m) => m.id === id);
  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [visibleCount, setVisibleCount] = useState(2);
  const wave = useRef(Array.from({ length: 7 }, () => new Animated.Value(0.3))).current;

  useEffect(() => {
    if (playing) {
      wave.forEach((w, i) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(w, { toValue: 1, duration: 300 + i * 80, useNativeDriver: true }),
            Animated.timing(w, { toValue: 0.3, duration: 300 + i * 80, useNativeDriver: true }),
          ])
        ).start();
      });
      if (visibleCount < TRANSCRIPT.length) {
        const interval = setInterval(() => setVisibleCount((c) => Math.min(c + 1, TRANSCRIPT.length)), 2800);
        return () => clearInterval(interval);
      }
    } else {
      wave.forEach((w) => w.stopAnimation());
    }
  }, [playing]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>Match #{match?.matchNumber ?? "–"}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]}>
        <View style={styles.avatars}>
          <View style={styles.avatarSide}>
            <View style={[styles.avatarCircle, { backgroundColor: `${colors.accent}33`, borderColor: playing ? colors.accent : "transparent", borderWidth: 2 }]}>
              <Text style={[styles.avatarIcon, { color: colors.accent }]}>You</Text>
            </View>
            <Text style={[styles.avatarLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Your AI</Text>
          </View>

          <View style={styles.waveformCenter}>
            {wave.map((w, i) => (
              <Animated.View key={i} style={[styles.waveBar, { backgroundColor: playing ? colors.accent : colors.border, transform: [{ scaleY: w }] }]} />
            ))}
          </View>

          <View style={styles.avatarSide}>
            <View style={[styles.avatarCircle, { backgroundColor: `${colors.surfaceVariant}`, borderColor: !playing ? colors.border : "transparent", borderWidth: 2 }]}>
              <Text style={[styles.avatarIcon, { color: colors.mutedForeground }]}>#{match?.matchNumber ?? "?"}</Text>
            </View>
            <Text style={[styles.avatarLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Their AI</Text>
          </View>
        </View>

        <View style={styles.insights}>
          <View style={[styles.insightChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Sparkles size={12} color={colors.accent} />
            <Text style={[styles.insightText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>They value emotional stability</Text>
          </View>
          <View style={[styles.insightChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Sparkles size={12} color={colors.accent} />
            <Text style={[styles.insightText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>Strong alignment: growth mindset</Text>
          </View>
        </View>

        {showTranscript && (
          <View style={[styles.transcript, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.transcriptLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>TRANSCRIPT</Text>
            {TRANSCRIPT.slice(0, visibleCount).map((line, i) => (
              <View key={i} style={[styles.transcriptLine, { borderLeftColor: line.speaker === "you" ? colors.accent : colors.border }]}>
                <Text style={[styles.transcriptSpeaker, { color: line.speaker === "you" ? colors.accent : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                  {line.speaker === "you" ? "Your AI" : `Match #${match?.matchNumber}`}
                </Text>
                <Text style={[styles.transcriptText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>{line.text}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={[styles.controls, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24), backgroundColor: colors.background }]}>
        <Pressable style={[styles.controlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => { setShowTranscript(!showTranscript); Haptics.selectionAsync(); }}>
          <Text style={[styles.controlLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{showTranscript ? "Hide" : "Transcript"}</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.playBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
          onPress={() => { setPlaying(!playing); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
        >
          {playing ? <Pause size={22} color={colors.primaryForeground} /> : <Play size={22} color={colors.primaryForeground} />}
        </Pressable>

        <Pressable
          style={[styles.controlBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push({ pathname: "/decision/[id]", params: { id: id ?? "" } }); }}
        >
          <Text style={[styles.controlLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Decide</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  headerTitle: { fontSize: 16 },
  content: { paddingHorizontal: 20, gap: 20, paddingTop: 20 },
  avatars: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 0, paddingVertical: 20 },
  avatarSide: { alignItems: "center", gap: 8 },
  avatarCircle: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  avatarIcon: { fontSize: 13, fontWeight: "600" },
  avatarLabel: { fontSize: 12 },
  waveformCenter: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, marginHorizontal: 12 },
  waveBar: { width: 4, height: 40, borderRadius: 2 },
  insights: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  insightChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  insightText: { fontSize: 13 },
  transcript: { borderRadius: 20, borderWidth: 1, padding: 18, gap: 14 },
  transcriptLabel: { fontSize: 11, letterSpacing: 2 },
  transcriptLine: { borderLeftWidth: 2, paddingLeft: 12, gap: 3 },
  transcriptSpeaker: { fontSize: 11, letterSpacing: 1 },
  transcriptText: { fontSize: 15, lineHeight: 22 },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 28, paddingTop: 16, borderTopWidth: 1, borderTopColor: "#3D3733" },
  controlBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, borderWidth: 1 },
  controlLabel: { fontSize: 14 },
  playBtn: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
});
