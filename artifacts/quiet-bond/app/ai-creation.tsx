import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { Audio } from "expo-av";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mic, Square, CheckCircle } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { apiPost } from "@/lib/api";

type Phase = "voice_prompt" | "recording" | "recorded" | "building" | "done";

interface BuildStep {
  label: string;
  key: "voice" | "kb" | "agent";
}

const BUILD_STEPS: BuildStep[] = [
  { label: "Cloning your voice", key: "voice" },
  { label: "Saving your personality profile", key: "kb" },
  { label: "Creating your AI persona", key: "agent" },
];

const VOICE_PROMPT =
  "Hi! I'm so excited to be here on Quiet Bond. I believe in building real connections based on shared values and genuine curiosity. I'm looking for someone who is honest, thoughtful, and ready to grow together. I love meaningful conversations, quiet evenings, and adventures that challenge me.";

export default function AICreationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, completeOnboarding } = useApp();
  const params = useLocalSearchParams<{
    name?: string;
    age?: string;
    gender?: string;
    lookingFor?: string;
    answers?: string;
  }>();
  const [phase, setPhase] = useState<Phase>("voice_prompt");
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [clonedVoiceId, setClonedVoiceId] = useState<string | null>(null);
  const durationRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    ).start();
    return () => {
      if (durationRef.current) clearInterval(durationRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      if (Platform.OS !== "web") {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Microphone Permission", "Please allow microphone access to clone your voice.");
          return;
        }
        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      }
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync({
        android: { extension: ".m4a", outputFormat: 2, audioEncoder: 3, sampleRate: 44100, numberOfChannels: 1, bitRate: 128000 },
        ios: { extension: ".m4a", outputFormat: "aac" as unknown as number, audioQuality: 127, sampleRate: 44100, numberOfChannels: 1, bitRate: 128000, linearPCMBitDepth: 16, linearPCMIsBigEndian: false, linearPCMIsFloat: false },
        web: { mimeType: "audio/webm", bitsPerSecond: 128000 },
      });
      await rec.startAsync();
      setRecording(rec);
      setPhase("recording");
      setRecordingDuration(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      durationRef.current = setInterval(() => setRecordingDuration((d) => d + 1), 1000);
    } catch (e) {
      Alert.alert("Recording Error", "Could not start recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    if (durationRef.current) clearInterval(durationRef.current);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setRecording(null);
    setRecordingUri(uri ?? null);
    setPhase("recorded");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const buildAIPersona = async (skipVoice = false) => {
    setPhase("building");
    setCompletedSteps(new Set());
    setErrorMsg(null);

    const userName = params.name || user?.name || "User";
    const age = params.age || user?.age || "";
    const gender = params.gender || user?.gender || "";
    const lookingFor = params.lookingFor || user?.lookingFor || "";
    const quizAnswers = params.answers
      ? (() => { try { return JSON.parse(params.answers!); } catch { return {}; } })()
      : user?.personality
      ? (() => { try { return JSON.parse(user.personality); } catch { return {}; } })()
      : {};

    const personalityData = { name: userName, age, gender, lookingFor, quizAnswers };

    try {
      let voiceId: string | null = clonedVoiceId;

      if (!skipVoice && !voiceId && recordingUri && Platform.OS !== "web") {
        setCurrentStep("voice");
        const audioRes = await fetch(recordingUri);
        const blob = await audioRes.blob();
        const base64 = await blobToBase64(blob);
        const cloneResult = await apiPost<{ voiceId: string }>("/elevenlabs/clone-voice", {
          audioBase64: base64,
          mimeType: "audio/m4a",
          userName,
        });
        if (cloneResult.error || !cloneResult.data?.voiceId) {
          throw new Error(cloneResult.error ?? "Voice clone failed.");
        }
        voiceId = cloneResult.data.voiceId;
        setClonedVoiceId(voiceId);
      }
      setCompletedSteps((s) => new Set([...s, "voice"]));

      setCurrentStep("kb");
      const agentResult = await apiPost<{ agentId: string; kbId: string; voiceId: string }>(
        "/elevenlabs/create-agent",
        { personalityData, userName, voiceId }
      );
      if (agentResult.error) throw new Error(agentResult.error);
      setCompletedSteps((s) => new Set([...s, "kb", "agent"]));
      setCurrentStep(null);

      completeOnboarding({
        name: userName,
        age: String(age),
        gender: String(gender),
        lookingFor: String(lookingFor),
        values: Array.isArray(quizAnswers.values) ? quizAnswers.values : [],
        personality: JSON.stringify(quizAnswers),
      });

      await new Promise((r) => setTimeout(r, 600));
      setPhase("done");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Something went wrong.");
      setCurrentStep(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const formatDuration = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 40);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 40);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.inner, { paddingTop: topPad, paddingBottom: botPad }]}>
        <View style={styles.top}>
          <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            {phase === "done" ? "Your AI persona\nis ready." : "Creating your\nAI persona…"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {phase === "voice_prompt" ? "Record your voice so your clone can speak for you."
              : phase === "recording" ? "Recording… speak the prompt naturally."
              : phase === "recorded" ? "Great! Ready to build your AI clone."
              : phase === "building" ? "Building with ElevenLabs…"
              : "Others can now talk to your AI clone."}
          </Text>
        </View>

        <View style={styles.glowArea}>
          <Animated.View style={[styles.glowOuter, { borderColor: `${colors.accent}22`, transform: [{ scale: pulse }] }]} />
          <Animated.View style={[styles.glowMid, { borderColor: `${colors.accent}44`, opacity: glow }]} />
          <View style={[styles.glowCenter, { backgroundColor: `${colors.accent}18` }]}>
            <Animated.View style={[styles.innerCircle, { backgroundColor: `${colors.accent}30`, transform: [{ scale: pulse }] }]}>
              {phase === "done"
                ? <CheckCircle size={28} color={colors.accent} />
                : <View style={[styles.core, { backgroundColor: phase === "recording" ? "#E57373" : colors.accent }]} />
              }
            </Animated.View>
          </View>
          {phase === "recording" && (
            <Text style={[styles.recTimer, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {formatDuration(recordingDuration)}
            </Text>
          )}
        </View>

        <View style={styles.bottom}>
          {(phase === "voice_prompt" || phase === "recording" || phase === "recorded") && (
            <View style={[styles.promptCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.promptLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                READ ALOUD
              </Text>
              <Text style={[styles.promptText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
                {VOICE_PROMPT}
              </Text>
            </View>
          )}

          {phase === "building" && (
            <View style={[styles.steps, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {BUILD_STEPS.map((step, i) => {
                const isDone = completedSteps.has(step.key);
                const isActive = currentStep === step.key;
                return (
                  <View key={step.key} style={[styles.step, i < BUILD_STEPS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                    <View style={[styles.stepDot, { backgroundColor: isDone ? colors.accent : isActive ? `${colors.accent}55` : colors.surfaceVariant }]} />
                    <Text style={[styles.stepLabel, { color: isDone || isActive ? colors.foreground : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      {step.label}
                    </Text>
                    {isDone && <Text style={[styles.stepCheck, { color: colors.accent }]}>✓</Text>}
                    {isActive && !isDone && (
                      <View style={styles.dots}>
                        {[0, 1, 2].map((d) => <View key={d} style={[styles.dot, { backgroundColor: colors.accent }]} />)}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {errorMsg && (
            <View style={[styles.errorCard, { backgroundColor: "#2A1A1A", borderColor: "#E57373" }]}>
              <Text style={[styles.errorText, { color: "#E57373", fontFamily: "Inter_400Regular" }]}>{errorMsg}</Text>
              <Pressable onPress={() => buildAIPersona(false)} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
                <Text style={[{ color: colors.accent, fontFamily: "Inter_500Medium", fontSize: 14, marginTop: 4 }]}>Try again</Text>
              </Pressable>
            </View>
          )}

          {phase === "voice_prompt" && (
            <View style={styles.actions}>
              <Pressable
                style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
                onPress={startRecording}
              >
                <Mic size={18} color={colors.primaryForeground} />
                <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Start Recording</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryBtn, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                onPress={() => buildAIPersona(true)}
              >
                <Text style={[styles.secondaryBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Skip — use default voice</Text>
              </Pressable>
            </View>
          )}

          {phase === "recording" && (
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: "#E57373", opacity: pressed ? 0.85 : 1 }]}
              onPress={stopRecording}
            >
              <Square size={16} color="#fff" />
              <Text style={[styles.primaryBtnText, { color: "#fff", fontFamily: "Inter_600SemiBold" }]}>Stop Recording</Text>
            </Pressable>
          )}

          {phase === "recorded" && (
            <View style={styles.actions}>
              <Pressable
                style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
                onPress={() => buildAIPersona(false)}
              >
                <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Build My AI Clone</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.secondaryBtn, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                onPress={startRecording}
              >
                <Mic size={14} color={colors.mutedForeground} />
                <Text style={[styles.secondaryBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                  Re-record ({formatDuration(recordingDuration)})
                </Text>
              </Pressable>
            </View>
          )}

          {phase === "done" && (
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
              onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); router.replace("/(tabs)"); }}
            >
              <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>Enter Matching</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  top: { gap: 8 },
  title: { fontSize: 36, lineHeight: 42 },
  subtitle: { fontSize: 15, lineHeight: 22 },
  glowArea: { alignItems: "center", justifyContent: "center", height: 180 },
  glowOuter: { position: "absolute", width: 180, height: 180, borderRadius: 90, borderWidth: 1 },
  glowMid: { position: "absolute", width: 140, height: 140, borderRadius: 70, borderWidth: 1 },
  glowCenter: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center" },
  innerCircle: { width: 68, height: 68, borderRadius: 34, alignItems: "center", justifyContent: "center" },
  core: { width: 28, height: 28, borderRadius: 14 },
  recTimer: { position: "absolute", bottom: 0, fontSize: 13 },
  bottom: { gap: 12 },
  promptCard: { borderRadius: 18, borderWidth: 1, padding: 18, gap: 10 },
  promptLabel: { fontSize: 10, letterSpacing: 2 },
  promptText: { fontSize: 14, lineHeight: 22 },
  steps: { borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  step: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 16 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepLabel: { flex: 1, fontSize: 15 },
  stepCheck: { fontSize: 14 },
  dots: { flexDirection: "row", gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  errorCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  errorText: { fontSize: 14, lineHeight: 20 },
  actions: { gap: 10 },
  primaryBtn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  primaryBtnText: { fontSize: 16 },
  secondaryBtn: { height: 48, borderRadius: 24, borderWidth: 1, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 },
  secondaryBtnText: { fontSize: 14 },
});
