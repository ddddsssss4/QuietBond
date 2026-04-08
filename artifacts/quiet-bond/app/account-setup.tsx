import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";

const GENDERS = ["Man", "Woman", "Non-binary", "Other"];
const LOOKING_FOR = ["Women", "Men", "Everyone"];

export default function AccountSetupScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [locationEnabled, setLocationEnabled] = useState(false);

  const canContinue = name.trim().length > 1 && age.length > 0 && gender && lookingFor;

  const handleContinue = () => {
    if (!canContinue) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/quiz", params: { name, age, gender, lookingFor } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: "15%", backgroundColor: colors.accent }]} />
        </View>
        <Text style={[styles.progressText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>1 of 6</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 40) }]} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Let's start with you.</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>No judgment here — just the basics.</Text>

        <View style={styles.fields}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>YOUR NAME</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.input, color: colors.foreground, borderColor: name ? colors.accent : "transparent", fontFamily: "Inter_400Regular" }]}
              value={name}
              onChangeText={setName}
              placeholder="First name or nickname"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>YOUR AGE</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.input, color: colors.foreground, borderColor: age ? colors.accent : "transparent", fontFamily: "Inter_400Regular" }]}
              value={age}
              onChangeText={(v) => setAge(v.replace(/[^0-9]/g, ""))}
              placeholder="How old are you?"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numeric"
              maxLength={2}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>I IDENTIFY AS</Text>
            <View style={styles.pills}>
              {GENDERS.map((g) => (
                <Pressable
                  key={g}
                  style={[styles.pill, { backgroundColor: gender === g ? colors.accent : colors.surface, borderColor: gender === g ? colors.accent : colors.border }]}
                  onPress={() => { setGender(g); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.pillText, { color: gender === g ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>{g}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>INTERESTED IN</Text>
            <View style={styles.pills}>
              {LOOKING_FOR.map((l) => (
                <Pressable
                  key={l}
                  style={[styles.pill, { backgroundColor: lookingFor === l ? colors.accent : colors.surface, borderColor: lookingFor === l ? colors.accent : colors.border }]}
                  onPress={() => { setLookingFor(l); Haptics.selectionAsync(); }}
                >
                  <Text style={[styles.pillText, { color: lookingFor === l ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>{l}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>LOCATION (OPTIONAL)</Text>
            <Pressable
              style={[styles.toggle, { backgroundColor: locationEnabled ? `${colors.accent}22` : colors.input, borderColor: locationEnabled ? colors.accent : colors.border }]}
              onPress={() => { setLocationEnabled(!locationEnabled); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.toggleText, { color: locationEnabled ? colors.accent : colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                {locationEnabled ? "Location enabled" : "Enable location for better matches"}
              </Text>
              <View style={[styles.toggleDot, { backgroundColor: locationEnabled ? colors.accent : colors.border }]} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16), paddingHorizontal: 28 }]}>
        <Pressable
          style={({ pressed }) => [styles.continueBtn, { backgroundColor: canContinue ? colors.accent : colors.surface, opacity: pressed ? 0.85 : 1 }]}
          onPress={handleContinue}
          disabled={!canContinue}
        >
          <Text style={[styles.continueBtnText, { color: canContinue ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>Continue</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  progressBar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: "#3D3733", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 2 },
  progressText: { fontSize: 12 },
  content: { paddingHorizontal: 28, paddingTop: 16, gap: 0 },
  title: { fontSize: 32, lineHeight: 38, marginBottom: 8 },
  subtitle: { fontSize: 16, marginBottom: 32 },
  fields: { gap: 28 },
  field: { gap: 10 },
  label: { fontSize: 11, letterSpacing: 2 },
  input: { borderRadius: 16, paddingHorizontal: 18, paddingVertical: 16, fontSize: 16, borderWidth: 1 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  pillText: { fontSize: 14 },
  toggle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 16, paddingHorizontal: 18, paddingVertical: 16, borderWidth: 1 },
  toggleText: { fontSize: 15 },
  toggleDot: { width: 10, height: 10, borderRadius: 5 },
  footer: { borderTopWidth: 0 },
  continueBtn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  continueBtnText: { fontSize: 16 },
});
