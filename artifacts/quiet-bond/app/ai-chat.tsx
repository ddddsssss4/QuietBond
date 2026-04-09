import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Heart, Mic, MicOff, PhoneOff } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { apiGet, apiPost } from "@/lib/api";

interface SignedUrlData {
  signedUrl: string;
  ownerName: string;
  agentId: string;
}

interface InterestStatus {
  hasInterested: boolean;
  isMutual: boolean;
}

type CallStatus = "idle" | "connecting" | "connected" | "listening" | "speaking" | "ended" | "error";

function buildAgentHtml(signedUrl: string, ownerName: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%;
      background: #1A1714;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .label {
      position: fixed;
      top: 24px; left: 0; right: 0;
      text-align: center;
      font-family: -apple-system, sans-serif;
      font-size: 15px;
      color: #9C928C;
    }
    elevenlabs-convai {
      --el-convai-widget-size: 88px;
    }
  </style>
</head>
<body>
  <p class="label">${ownerName}'s AI Clone</p>
  <elevenlabs-convai signed-url="${signedUrl}"></elevenlabs-convai>
  <script src="https://elevenlabs.io/convai-widget/index.js" async type="text/javascript"></script>
  <script>
    window.addEventListener('load', function () {
      var el = document.querySelector('elevenlabs-convai');
      if (!el) return;
      el.addEventListener('elevenlabs-convai:call_started', function () {
        try { window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'call_started' })); } catch(e){}
      });
      el.addEventListener('elevenlabs-convai:call_ended', function () {
        try { window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'call_ended' })); } catch(e){}
      });
    });
  </script>
</body>
</html>`;
}

function NativeVoiceWidget({ signedUrl, ownerName, onCallStart, onCallEnd }: {
  signedUrl: string;
  ownerName: string;
  onCallStart?: () => void;
  onCallEnd?: () => void;
}) {
  const { WebView } = require("react-native-webview");
  return (
    <WebView
      source={{ html: buildAgentHtml(signedUrl, ownerName) }}
      style={styles.webview}
      originWhitelist={["*"]}
      javaScriptEnabled
      domStorageEnabled
      mediaPlaybackRequiresUserAction={false}
      allowsInlineMediaPlayback
      mediaCapturePermissionGrantType="grant"
      onMessage={(event: any) => {
        try {
          const msg = JSON.parse(event.nativeEvent.data) as { type: string };
          if (msg.type === "call_started") onCallStart?.();
          if (msg.type === "call_ended") onCallEnd?.();
        } catch {}
      }}
    />
  );
}

function WebVoiceWidget({ signedUrl, ownerName, onStatusChange }: {
  signedUrl: string;
  ownerName: string;
  onStatusChange?: (status: CallStatus) => void;
}) {
  const colors = useColors();
  const [status, setStatus] = useState<CallStatus>("idle");
  const [muted, setMuted] = useState(false);
  const conversationRef = useRef<any>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const updateStatus = useCallback((s: CallStatus) => {
    setStatus(s);
    onStatusChange?.(s);
  }, [onStatusChange]);

  useEffect(() => {
    if (status === "speaking" || status === "listening") {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.18, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [status, pulseAnim]);

  const startCall = async () => {
    if (status !== "idle" && status !== "ended") return;
    updateStatus("connecting");
    try {
      const { Conversation } = await import("@11labs/client");
      const conv = await (Conversation as any).startSession({
        signedUrl,
        onConnect: () => updateStatus("listening"),
        onDisconnect: () => {
          conversationRef.current = null;
          updateStatus("ended");
        },
        onModeChange: ({ mode }: { mode: string }) => {
          updateStatus(mode === "speaking" ? "speaking" : "listening");
        },
        onError: (err: string) => {
          console.error("ElevenLabs error:", err);
          updateStatus("error");
          conversationRef.current = null;
        },
      });
      conversationRef.current = conv;
    } catch (e) {
      console.error("Failed to start conversation:", e);
      updateStatus("error");
    }
  };

  const endCall = async () => {
    if (conversationRef.current) {
      await conversationRef.current.endSession();
      conversationRef.current = null;
    }
    updateStatus("ended");
  };

  const toggleMute = async () => {
    if (!conversationRef.current) return;
    const next = !muted;
    setMuted(next);
    conversationRef.current.setMicMuted?.(next);
  };

  const isActive = status === "connected" || status === "listening" || status === "speaking";

  const orbColor = status === "speaking"
    ? colors.accent
    : status === "listening"
    ? "#7BB8A8"
    : `${colors.accent}55`;

  const statusLabel: Record<CallStatus, string> = {
    idle: `Tap to talk with ${ownerName}'s AI Clone`,
    connecting: "Connecting…",
    connected: "Connected",
    listening: "Listening…",
    speaking: `${ownerName}'s AI is speaking…`,
    ended: "Conversation ended",
    error: "Connection failed — tap to retry",
  };

  return (
    <View style={styles.webVoiceContainer}>
      <View style={styles.webVoiceCard}>
        <View style={styles.voiceTop}>
          <View style={[styles.voiceBadge, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <Text style={[styles.voiceBadgeText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
              {status === "idle" ? "Ready" : status === "connecting" ? "Connecting" : status === "ended" ? "Ended" : "Live"}
            </Text>
          </View>
          <Text style={[styles.voiceTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            {ownerName}&apos;s AI Clone
          </Text>
          <Text style={[styles.voiceSubtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Tap the mic to start a voice conversation. Use mute or end call when needed.
          </Text>
        </View>

        <View style={styles.orbSection}>
          <Pressable onPress={isActive ? undefined : startCall} style={styles.orbWrap}>
          <Animated.View style={[
            styles.orbOuter,
            { borderColor: orbColor, transform: [{ scale: pulseAnim }] }
          ]}>
            <Animated.View style={[styles.orbInner, { backgroundColor: orbColor }]}>
              {status === "connecting"
                ? <ActivityIndicator color="#fff" size="small" />
                : <Mic size={28} color="#fff" />}
            </Animated.View>
          </Animated.View>
        </Pressable>

        <Text style={[styles.statusLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          {statusLabel[status]}
        </Text>
        </View>

        <View style={styles.controlPanel}>
          <View style={styles.controlRow}>
            <Pressable
              style={({ pressed }) => [
                styles.controlBtn,
                { backgroundColor: muted ? `${colors.accent}33` : colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }
              ]}
              onPress={toggleMute}
              disabled={!isActive}
            >
              {muted ? <MicOff size={18} color={colors.accent} /> : <Mic size={18} color={colors.mutedForeground} />}
              <Text style={[styles.controlBtnText, { color: muted ? colors.accent : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {muted ? "Unmute" : "Mute"}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.controlBtn,
                { backgroundColor: "#3D1E1E", borderColor: "#6B2A2A", opacity: pressed ? 0.7 : 1 }
              ]}
              onPress={endCall}
              disabled={!isActive}
            >
              <PhoneOff size={18} color="#E57373" />
              <Text style={[styles.controlBtnText, { color: "#E57373", fontFamily: "Inter_400Regular" }]}>
                End Call
              </Text>
            </Pressable>
          </View>

          {status === "ended" && (
            <Pressable
              style={({ pressed }) => [
                styles.retryBtn,
                { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }
              ]}
              onPress={startCall}
            >
              <Text style={[styles.retryBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                Start another conversation
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

export default function AiChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matchId } = useLocalSearchParams<{ matchId: string }>();
  const [signedUrlData, setSignedUrlData] = useState<SignedUrlData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [interested, setInterested] = useState(false);
  const [callActive, setCallActive] = useState(false);

  useEffect(() => {
    if (!matchId) { setError("No match ID provided."); setLoading(false); return; }
    Promise.all([
      apiGet<SignedUrlData>(`/elevenlabs/signed-url/${matchId}`),
      apiGet<InterestStatus>(`/interactions/${matchId}/status`),
    ]).then(([urlRes, statusRes]) => {
      if (urlRes.data) {
        setSignedUrlData(urlRes.data);
      } else {
        setError(urlRes.error ?? "Could not load agent.");
      }
      if (statusRes.data) {
        if (statusRes.data.isMutual) {
          router.replace({ pathname: "/real-chat", params: { matchId } });
          return;
        }
        if (statusRes.data.hasInterested) {
          setInterested(true);
        }
      }
      setLoading(false);
    });
  }, [matchId]);

  const expressInterest = async () => {
    if (!matchId || interested) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInterested(true);
    const res = await apiPost<{ success: boolean; isMutual: boolean }>(`/interactions/${matchId}/interest`, {});
    if (res.data?.isMutual) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({ pathname: "/real-chat", params: { matchId } });
    }
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const isWeb = Platform.OS === "web";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.micOrb, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
            <Mic size={16} color={colors.mutedForeground} />
          </View>
          <View>
            <Text style={[styles.headerName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              {signedUrlData?.ownerName ?? "Loading…"}'s AI Clone
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Voice conversation · powered by ElevenLabs
            </Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.heartBtn,
            { borderColor: interested ? colors.accent : colors.border, opacity: pressed ? 0.7 : 1 },
          ]}
          onPress={expressInterest}
        >
          <Heart
            size={17}
            color={interested ? colors.accent : colors.mutedForeground}
            fill={interested ? colors.accent : "none"}
          />
        </Pressable>
      </View>

      {/* Body */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={[styles.loadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Connecting to AI clone…
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <View style={[styles.errorOrb, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
            <MicOff size={28} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.errorTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            AI Clone Unavailable
          </Text>
          <Text style={[styles.errorBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            {error}
          </Text>
          <Pressable
            style={({ pressed }) => [styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.backBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>Go Back</Text>
          </Pressable>
        </View>
      ) : isWeb ? (
        <WebVoiceWidget
          signedUrl={signedUrlData!.signedUrl}
          ownerName={signedUrlData!.ownerName}
          onStatusChange={(s) => setCallActive(s === "connected" || s === "listening" || s === "speaking")}
        />
      ) : (
        <View style={styles.webviewContainer}>
          <NativeVoiceWidget
            signedUrl={signedUrlData!.signedUrl}
            ownerName={signedUrlData!.ownerName}
            onCallStart={() => setCallActive(true)}
            onCallEnd={() => setCallActive(false)}
          />
        </View>
      )}

      {/* Bottom bar (native / idle web) */}
      {!loading && !error && !isWeb && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
          {!interested ? (
            <Pressable
              style={({ pressed }) => [styles.interestBtn, { backgroundColor: `${colors.accent}18`, borderColor: `${colors.accent}44`, opacity: pressed ? 0.8 : 1 }]}
              onPress={expressInterest}
            >
              <Heart size={16} color={colors.accent} />
              <Text style={[styles.interestBtnText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
                I'm interested in this person
              </Text>
            </Pressable>
          ) : (
            <View style={[styles.interestedConfirm, { backgroundColor: `${colors.accent}18` }]}>
              <Heart size={16} color={colors.accent} fill={colors.accent} />
              <Text style={[styles.interestBtnText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
                Interest sent! They'll be notified.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Interest button shown inline for web after a conversation */}
      {!loading && !error && isWeb && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8, backgroundColor: colors.background, borderTopColor: colors.border }]}>
          {!interested ? (
            <Pressable
              style={({ pressed }) => [styles.interestBtn, { backgroundColor: `${colors.accent}18`, borderColor: `${colors.accent}44`, opacity: pressed ? 0.8 : 1 }]}
              onPress={expressInterest}
            >
              <Heart size={16} color={colors.accent} />
              <Text style={[styles.interestBtnText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
                I'm interested in this person
              </Text>
            </Pressable>
          ) : (
            <View style={[styles.interestedConfirm, { backgroundColor: `${colors.accent}18` }]}>
              <Heart size={16} color={colors.accent} fill={colors.accent} />
              <Text style={[styles.interestBtnText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
                Interest sent! They'll be notified.
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingBottom: 12,
    borderBottomWidth: 1, gap: 12,
  },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  micOrb: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  errorOrb: { width: 72, height: 72, borderRadius: 36, borderWidth: 1.5, alignItems: "center", justifyContent: "center", marginBottom: 4 },

  headerName: { fontSize: 15 },
  headerSub: { fontSize: 11 },
  heartBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 32 },
  loadingText: { fontSize: 14 },
  errorTitle: { fontSize: 22, textAlign: "center", marginBottom: 8 },
  errorBody: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  backBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, borderWidth: 1 },
  backBtnText: { fontSize: 14 },
  webviewContainer: { flex: 1 },
  webview: { flex: 1, backgroundColor: "#1A1714" },
  bottomBar: {
    paddingHorizontal: 20, paddingTop: 12,
    borderTopWidth: 1, gap: 8,
  },
  interestBtn: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 20, paddingVertical: 14,
    borderRadius: 20, borderWidth: 1,
    justifyContent: "center",
  },
  interestedConfirm: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 20, paddingVertical: 14,
    borderRadius: 20, justifyContent: "center",
  },
  interestBtnText: { fontSize: 14 },
  hint: { fontSize: 12, textAlign: "center", lineHeight: 18 },

  webVoiceContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
  },
  webVoiceCard: {
    flex: 1,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.02)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 20,
    justifyContent: "space-between",
    gap: 20,
  },
  voiceTop: {
    alignItems: "center",
    gap: 10,
    paddingTop: 8,
  },
  voiceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  voiceBadgeText: { fontSize: 12, letterSpacing: 0.4 },
  voiceTitle: { fontSize: 24, textAlign: "center" },
  voiceSubtitle: { fontSize: 14, textAlign: "center", lineHeight: 20, maxWidth: 300 },
  orbSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
  },
  orbWrap: { alignItems: "center", justifyContent: "center" },
  orbOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  orbInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  statusLabel: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  controlPanel: {
    gap: 12,
    alignItems: "center",
  },
  controlRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    justifyContent: "center",
  },
  controlBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    minWidth: 118,
    justifyContent: "center",
  },
  controlBtnText: { fontSize: 14 },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  retryBtnText: { fontSize: 14 },
});
