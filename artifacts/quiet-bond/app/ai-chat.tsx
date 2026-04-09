import React, { useEffect, useRef, useState } from "react";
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
import { ChevronLeft, Heart, PhoneOff } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { WebView } from "react-native-webview";
import { useColors } from "@/hooks/useColors";
import { apiGet, apiPost } from "@/lib/api";

interface SignedUrlData {
  signedUrl: string;
  ownerName: string;
  agentId: string;
}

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
      letter-spacing: 0.2px;
    }
    elevenlabs-convai {
      --el-convai-widget-size: 88px;
    }
  </style>
</head>
<body>
  <p class="label">${ownerName}'s AI Clone</p>
  <elevenlabs-convai signed-url="${signedUrl}"></elevenlabs-convai>
  <script
    src="https://elevenlabs.io/convai-widget/index.js"
    async
    type="text/javascript"
  ></script>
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
    apiGet<SignedUrlData>(`/elevenlabs/signed-url/${matchId}`).then((res) => {
      if (res.data) {
        setSignedUrlData(res.data);
      } else {
        setError(res.error ?? "Could not load agent.");
      }
      setLoading(false);
    });
  }, [matchId]);

  const expressInterest = async () => {
    if (!matchId || interested) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInterested(true);
    await apiPost(`/interactions/${matchId}/interest`, {});
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const agentHtml = signedUrlData
    ? buildAgentHtml(signedUrlData.signedUrl, signedUrlData.ownerName)
    : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, { backgroundColor: `${colors.accent}22` }]}>
            <Text style={{ fontSize: 18 }}>🎙️</Text>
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
          <Text style={{ fontSize: 40, marginBottom: 16 }}>🤖</Text>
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
      ) : (
        <View style={styles.webviewContainer}>
          <WebView
            source={{ html: agentHtml! }}
            style={styles.webview}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            mediaPlaybackRequiresUserAction={false}
            allowsInlineMediaPlayback
            mediaCapturePermissionGrantType="grant"
            onMessage={(event) => {
              try {
                const msg = JSON.parse(event.nativeEvent.data) as { type: string };
                if (msg.type === "call_started") setCallActive(true);
                if (msg.type === "call_ended") setCallActive(false);
              } catch {}
            }}
          />
        </View>
      )}

      {/* Bottom hint */}
      {!loading && !error && (
        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 8 : 16), backgroundColor: colors.background, borderTopColor: colors.border }]}>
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
          <Text style={[styles.hint, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Tap the mic button inside the widget to start the voice call
          </Text>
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
  headerAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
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
});
