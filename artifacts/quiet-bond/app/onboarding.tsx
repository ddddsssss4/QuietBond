import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowRight, Eye, EyeOff, Sparkles, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/lib/auth";
import { useApp } from "@/contexts/AppContext";

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, register, isAuthenticated } = useAuth();
  const { isReady, onboardingDone } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [mode, setMode] = useState<"signin" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (isAuthenticated && isReady) {
      router.replace(onboardingDone ? "/(tabs)" : "/account-setup");
    }
  }, [isAuthenticated, isReady, onboardingDone]);

  const handleSubmit = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Please enter your name.");
      return;
    }
    setSubmitting(true);
    const result =
      mode === "register"
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password);
    setSubmitting(false);
    if (result.success) {
      setModalVisible(false);
      router.replace(onboardingDone ? "/(tabs)" : "/account-setup");
    } else {
      setError(result.error ?? "Something went wrong.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={["rgba(167,138,127,0.15)", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />
      <View style={[styles.ringOuter, { borderColor: colors.border }]} />
      <View style={[styles.ringMid, { borderColor: `${colors.accent}44` }]} />
      <View style={[styles.ringInner, { borderColor: `${colors.border}66` }]} />

      <View
        style={[
          styles.inner,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16),
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 24),
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.wordmark, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            QUIET BOND
          </Text>
          <Sparkles size={16} color={colors.mutedForeground} />
        </View>

        <View style={styles.heroSection}>
          <Text style={[styles.eyebrow, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>
            INTENTIONAL CONNECTION
          </Text>
          <Text style={[styles.headline, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            Meet people{"\n"}who match{"\n"}your values.
          </Text>
          <Text style={[styles.subtext, { color: "#EAE6E1", fontFamily: "Inter_400Regular" }]}>
            We start with what matters. Talk to someone's AI clone first — no pressure, no photo-first judgment.
          </Text>
          <View style={[styles.listContainer, { borderLeftColor: colors.border }]}>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Answer thoughtful questions about your life, values, and expectations.
            </Text>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              You talk to their AI clone. Real people, real intentions — just without the awkward opener.
            </Text>
            <Text style={[styles.listItem, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              You only unlock profiles and direct chat when both sides feel it.
            </Text>
          </View>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 }]}
            onPress={() => { setMode("register"); setError(""); setModalVisible(true); }}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
              Get Started
            </Text>
            <ArrowRight size={18} color={colors.primaryForeground} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.ghostBtn, { opacity: pressed ? 0.6 : 1 }]}
            onPress={() => { setMode("signin"); setError(""); setModalVisible(true); }}
          >
            <Text style={[styles.ghostBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              Already have an account? Sign in
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalKAV}>
            <Pressable
              style={[styles.modalSheet, { backgroundColor: colors.surface }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
                  {mode === "register" ? "Create your account" : "Welcome back"}
                </Text>
                <Pressable onPress={() => setModalVisible(false)} hitSlop={12}>
                  <X size={20} color={colors.mutedForeground} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {mode === "register" && (
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                      Full name
                    </Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.surfaceVariant, color: colors.foreground, borderColor: colors.border }]}
                      placeholder="Your name"
                      placeholderTextColor={colors.mutedForeground}
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      fontFamily="Inter_400Regular"
                    />
                  </View>
                )}

                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                    Email
                  </Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.surfaceVariant, color: colors.foreground, borderColor: colors.border }]}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.mutedForeground}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                    Password
                  </Text>
                  <View style={[styles.passwordRow, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
                    <TextInput
                      style={[styles.passwordInput, { color: colors.foreground }]}
                      placeholder="Min. 6 characters"
                      placeholderTextColor={colors.mutedForeground}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoComplete={mode === "register" ? "new-password" : "current-password"}
                    />
                    <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                      {showPassword
                        ? <EyeOff size={18} color={colors.mutedForeground} />
                        : <Eye size={18} color={colors.mutedForeground} />}
                    </Pressable>
                  </View>
                </View>

                {!!error && (
                  <Text style={[styles.errorText, { color: "#E57373", fontFamily: "Inter_400Regular" }]}>
                    {error}
                  </Text>
                )}

                <Pressable
                  style={({ pressed }) => [styles.submitBtn, { backgroundColor: colors.accent, opacity: (pressed || submitting) ? 0.75 : 1 }]}
                  onPress={handleSubmit}
                  disabled={submitting}
                >
                  {submitting
                    ? <ActivityIndicator color={colors.primaryForeground} size="small" />
                    : <Text style={[styles.submitBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>
                        {mode === "register" ? "Create Account" : "Sign In"}
                      </Text>}
                </Pressable>

                <Pressable
                  style={styles.switchMode}
                  onPress={() => { setMode(mode === "register" ? "signin" : "register"); setError(""); }}
                >
                  <Text style={[styles.switchModeText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    {mode === "register" ? "Already have an account? Sign in" : "Don't have an account? Create one"}
                  </Text>
                </Pressable>
              </ScrollView>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  ringOuter: { position: "absolute", top: 60, left: "50%", marginLeft: -130, width: 260, height: 260, borderRadius: 130, borderWidth: 1, opacity: 0.5 },
  ringMid: { position: "absolute", top: 90, left: "50%", marginLeft: -100, width: 200, height: 200, borderRadius: 100, borderWidth: 1 },
  ringInner: { position: "absolute", top: 120, left: "50%", marginLeft: -70, width: 140, height: 140, borderRadius: 70, borderWidth: 1, opacity: 0.6 },
  inner: { flex: 1, paddingHorizontal: 28, justifyContent: "space-between" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  wordmark: { fontSize: 12, letterSpacing: 3 },
  heroSection: { gap: 20 },
  eyebrow: { fontSize: 11, letterSpacing: 3 },
  headline: { fontSize: 48, lineHeight: 50, letterSpacing: -1 },
  subtext: { fontSize: 17, lineHeight: 26 },
  listContainer: { borderLeftWidth: 1, paddingLeft: 16, gap: 12 },
  listItem: { fontSize: 14, lineHeight: 21 },
  buttons: { gap: 12 },
  primaryBtn: { height: 52, borderRadius: 26, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primaryBtnText: { fontSize: 16 },
  ghostBtn: { height: 48, alignItems: "center", justifyContent: "center" },
  ghostBtnText: { fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalKAV: { justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, paddingBottom: 48 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 28 },
  modalTitle: { fontSize: 22 },
  field: { marginBottom: 18 },
  label: { fontSize: 13, marginBottom: 8, letterSpacing: 0.5 },
  input: { height: 48, borderRadius: 12, paddingHorizontal: 16, fontSize: 15, borderWidth: 1 },
  passwordRow: { height: 48, borderRadius: 12, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", borderWidth: 1 },
  passwordInput: { flex: 1, fontSize: 15 },
  errorText: { fontSize: 14, marginBottom: 12, lineHeight: 20 },
  submitBtn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center", marginTop: 8 },
  submitBtnText: { fontSize: 16 },
  switchMode: { alignItems: "center", marginTop: 20, paddingBottom: 8 },
  switchModeText: { fontSize: 14 },
});
