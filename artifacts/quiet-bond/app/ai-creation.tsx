import { router } from "expo-router";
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

type Phase =
  | "voice_prompt"
  | "recording"
  | "recorded"
  | "building"
  | "done";

interface BuildStep {
  label: string;
  key: "kb" | "voice" | "agent";
}

const BUILD_STEPS: BuildStep[] = [
  { label: "Saving your personality profile", key: "kb" },
  { label: "Cloning your voice", key: "voice" },
  { label: "Creating your AI persona", key: "agent" },
];

const VOICE_PROMPT =
  "Hi! I'm so excited to be here on Quiet Bond. I believe in building real connections based on shared values and genuine curiosity. I'm looking for someone who is honest, thoughtful, and ready to grow together. I love meaningful conversations, quiet evenings, and adventures that challenge me.";

export default function AICreationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useApp();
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
  }, []);

  useEffect(() => {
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
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }

      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync({
        android: {
          extension: ".m4a",
          outputFormat: 2,
          audioEncoder: 3,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: ".m4a",
          outputFormat: "aac" as unknown as number,
          audioQuality: 127,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {
          mimeType: "audio/webm",
          bitsPerSecond: 128000,
        },
      });
      await rec.startAsync();
      setRecording(rec);
      setPhase("recording");
      setRecordingDuration(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      durationRef.current = setInterval(() => {
        setRecordingDuration((d) => d + 1);
      }, 1000);
    } catch (e) {
      console.error("Failed to start recording:", e);
      Alert.alert("Recording Error", "Could not start recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    try {
      if (durationRef.current) clearInterval(durationRef.current);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      setRecordingUri(uri ?? null);
      setPhase("recorded");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.error("Failed to stop recording:", e);
    }
  };

  const buildAIPersona = async (voiceIdOverride?: string | null) => {
    setPhase("building");
    setCompletedSteps(new Set());
    setErrorMsg(null);

    const userName = user?.name ?? "User";
    const personalityData = {
      name: userName,
      age: user?.age,
      gender: user?.gender,
      lookingFor: user?.lookingFor,
      quizAnswers: user?.personality ? JSON.parse(user.personality) : {},
    };

    try {
      let voiceId: string | null = voiceIdOverride ?? clonedVoiceId;

      if (!voiceId && recordingUri && Platform.OS !== "web") {
        setCurrentStep("voice");
        const res = await fetch(recordingUri);
        const blob = await res.blob();
        const base64 = await blobToBase64(blob);
        const result = await apiPost<{ voiceId: string }>("/elevenlabs/clone-voice", {
          audioBase64: base64,
          mimeType: "audio/m4a",
          userName,
        });
        if (result.error || !result.data?.voiceId) throw new Error(result.error ?? "Voice clone failed.");
        voiceId = result.data.voiceId;
        setClonedVoiceId(voiceId);
        setCompletedSteps((s) => new Set([...s, "voice"]));
      } else if (!voiceId) {
        throw new Error("Missing cloned voice id. Please record your voice first.");
      } else {
        setCompletedSteps((s) => new Set([...s, "voice"]));
      }

      setCurrentStep("kb");
      const agentResult = await apiPost<{ agentId: string; kbId: string; voiceId: string }>(
        "/elevenlabs/create-agent",
        { personalityData, userName, voiceId }
      );
      if (agentResult.error) throw new Error(agentResult.error);
      setCompletedSteps((s) => new Set([...s, "kb", "agent"]));
      setCurrentStep(null);

      await new Promise((r) => setTimeout(r, 800));
      setPhase("done");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setErrorMsg(msg);
      setCurrentStep(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleEnter = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/(tabs)");
  };

  const skipVoice = () => {
    buildAIPersona(null);
  };

  const formatDuration = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 40);
  const botPad = insets.bottom + (Platform.OS === "web" ? 34 : 40);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>...
