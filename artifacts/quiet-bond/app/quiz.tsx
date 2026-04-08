import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

const SECTIONS = [
  {
    title: "Personal Life",
    subtitle: "Section A · 2 of 6",
    progress: 0.3,
    icon: "🌿",
    questions: [
      {
        id: "lifestyle",
        q: "How would you describe your day-to-day lifestyle?",
        type: "pills",
        options: ["Introvert", "Extrovert", "Ambivert", "Homebody", "Explorer"],
      },
      {
        id: "hobbies",
        q: "What fills your free time?",
        type: "text",
        placeholder: "Reading, hiking, cooking, music...",
      },
    ],
  },
  {
    title: "Your Values",
    subtitle: "Section B · 3 of 6",
    progress: 0.45,
    icon: "💎",
    questions: [
      {
        id: "values",
        q: "What matters most to you in life?",
        type: "multi",
        options: ["Family", "Career", "Freedom", "Adventure", "Stability", "Growth", "Connection", "Faith"],
      },
    ],
  },
  {
    title: "Partner Expectations",
    subtitle: "Section C · 4 of 6",
    progress: 0.6,
    icon: "🤝",
    questions: [
      {
        id: "partnerTraits",
        q: "What emotional traits do you value most in a partner?",
        type: "multi",
        options: ["Empathy", "Honesty", "Humor", "Ambition", "Patience", "Curiosity"],
      },
    ],
  },
  {
    title: "Preferences & Icks",
    subtitle: "Section D · 5 of 6",
    progress: 0.75,
    icon: "✨",
    questions: [
      {
        id: "dealbreakers",
        q: "What are your absolute deal-breakers?",
        type: "text",
        placeholder: "Be honest — this shapes your matches",
      },
    ],
  },
];

export default function QuizScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ name: string; age: string; gender: string; lookingFor: string }>();
  const { completeOnboarding } = useApp();
  const [sectionIndex, setSectionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});

  const section = SECTIONS[sectionIndex];
  const isLast = sectionIndex === SECTIONS.length - 1;

  const handleSelect = (qId: string, val: string, multi?: boolean) => {
    Haptics.selectionAsync();
    if (multi) {
      const current = (answers[qId] as string[]) ?? [];
      const next = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
      setAnswers({ ...answers, [qId]: next });
    } else {
      setAnswers({ ...answers, [qId]: val });
    }
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isLast) {
      completeOnboarding({
        name: params.name ?? "",
        age: params.age ?? "",
        gender: params.gender ?? "",
        lookingFor: params.lookingFor ?? "",
        values: (answers["values"] as string[]) ?? [],
        personality: JSON.stringify(answers),
      });
      router.push("/ai-creation");
    } else {
      setSectionIndex(sectionIndex + 1);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => sectionIndex > 0 ? setSectionIndex(sectionIndex - 1) : router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${section.progress * 100}%`, backgroundColor: colors.accent }]} />
        </View>
        <Text style={[styles.progressText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{sectionIndex + 2} of 6</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 120 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.sectionBadge, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionBadgeText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{section.subtitle}</Text>
        </View>
        <Text style={[styles.sectionTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>{section.title}</Text>

        <View style={[styles.aiCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.aiAvatar, { backgroundColor: `${colors.accent}33` }]}>
            <Text style={styles.aiAvatarIcon}>{section.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            {section.questions.map((q) => (
              <View key={q.id} style={{ marginBottom: 20 }}>
                <Text style={[styles.question, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>{q.q}</Text>
                {q.type === "pills" && (
                  <View style={styles.pills}>
                    {q.options?.map((opt) => {
                      const selected = answers[q.id] === opt;
                      return (
                        <Pressable key={opt} style={[styles.pill, { backgroundColor: selected ? colors.accent : colors.surfaceVariant, borderColor: selected ? colors.accent : colors.border }]} onPress={() => handleSelect(q.id, opt)}>
                          <Text style={[styles.pillText, { color: selected ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>{opt}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
                {q.type === "multi" && (
                  <View style={styles.pills}>
                    {q.options?.map((opt) => {
                      const selected = ((answers[q.id] as string[]) ?? []).includes(opt);
                      return (
                        <Pressable key={opt} style={[styles.pill, { backgroundColor: selected ? colors.accent : colors.surfaceVariant, borderColor: selected ? colors.accent : colors.border }]} onPress={() => handleSelect(q.id, opt, true)}>
                          <Text style={[styles.pillText, { color: selected ? colors.primaryForeground : colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>{opt}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
                {q.type === "text" && (
                  <TextInput
                    style={[styles.textArea, { backgroundColor: colors.surfaceVariant, color: colors.foreground, borderColor: answers[q.id] ? colors.accent : "transparent", fontFamily: "Inter_400Regular" }]}
                    multiline
                    numberOfLines={3}
                    value={(answers[q.id] as string) ?? ""}
                    onChangeText={(v) => setAnswers({ ...answers, [q.id]: v })}
                    placeholder={q.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                  />
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 16) }]}>
        <Pressable
          style={({ pressed }) => [styles.nextBtn, { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 }]}
          onPress={handleNext}
        >
          <Text style={[styles.nextBtnText, { color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }]}>{isLast ? "Build my AI" : "Next"}</Text>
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
  content: { paddingHorizontal: 24, paddingTop: 8, gap: 16 },
  sectionBadge: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginBottom: 8 },
  sectionBadgeText: { fontSize: 12, letterSpacing: 0.5 },
  sectionTitle: { fontSize: 28, marginBottom: 20 },
  aiCard: { borderRadius: 20, padding: 20, borderWidth: 1, flexDirection: "row", gap: 14 },
  aiAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  aiAvatarIcon: { fontSize: 18 },
  question: { fontSize: 16, lineHeight: 24, marginBottom: 14 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  pill: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 18, borderWidth: 1 },
  pillText: { fontSize: 13 },
  textArea: { borderRadius: 14, padding: 14, fontSize: 15, borderWidth: 1, textAlignVertical: "top", minHeight: 80 },
  footer: { paddingHorizontal: 28, paddingTop: 12 },
  nextBtn: { height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  nextBtnText: { fontSize: 16 },
});
