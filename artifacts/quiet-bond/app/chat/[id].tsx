import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { ChevronLeft, Mic, Send } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { useApp, Message } from "@/contexts/AppContext";

const ICEBREAKERS = ["Ask about their morning routine", "What's something they've been reading?", "A place they'd love to visit"];

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { matches, messages, sendMessage } = useApp();
  const match = matches.find((m) => m.id === id);
  const msgs = messages[id ?? ""] ?? [];
  const [text, setText] = useState("");
  const [icebreakerIdx, setIcebreakerIdx] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(id!, text.trim());
    setText("");
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.msgRow, item.fromMe && styles.msgRowMe]}>
      <View style={[styles.msgBlock, { backgroundColor: item.fromMe ? colors.accent : colors.surface }]}>
        <Text style={[styles.msgText, { color: item.fromMe ? colors.primaryForeground : colors.foreground, fontFamily: "Inter_400Regular" }]}>{item.text}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 8) }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.headerInfo}>
          <View style={[styles.headerAvatar, { backgroundColor: `${colors.accent}33` }]}>
            <Text style={[styles.headerAvatarText, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>{match?.realName?.[0] ?? "?"}</Text>
          </View>
          <View>
            <Text style={[styles.headerName, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>{match?.realName ?? `Match #${match?.matchNumber}`}</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Connected via Quiet Bond</Text>
          </View>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <View style={[styles.icebreakerBar, { backgroundColor: colors.surface }]}>
        <Pressable
          onPress={() => setIcebreakerIdx((i) => (i + 1) % ICEBREAKERS.length)}
          style={[styles.icebreakerBtn, { borderColor: colors.border }]}
        >
          <Text style={[styles.icebreakerText, { color: colors.accent, fontFamily: "Inter_400Regular" }]}>💬 {ICEBREAKERS[icebreakerIdx]}</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={0}>
        <FlatList
          ref={flatRef}
          data={msgs}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.messages, { paddingBottom: 16 }]}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={[styles.emptyChatText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                You unlocked this connection. Say something thoughtful.
              </Text>
            </View>
          }
        />

        <View style={[styles.inputArea, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8) }]}>
          <Pressable style={[styles.micBtn, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
            <Mic size={18} color={colors.mutedForeground} />
          </Pressable>
          <TextInput
            style={[styles.input, { backgroundColor: colors.input, color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            value={text}
            onChangeText={setText}
            placeholder="Write something thoughtful…"
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={500}
          />
          <Pressable
            style={({ pressed }) => [styles.sendBtn, { backgroundColor: text.trim() ? colors.accent : colors.surface, opacity: pressed ? 0.85 : 1 }]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <Send size={18} color={text.trim() ? colors.primaryForeground : colors.mutedForeground} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12 },
  headerInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  headerAvatarText: { fontSize: 14 },
  headerName: { fontSize: 16 },
  headerSub: { fontSize: 11 },
  icebreakerBar: { paddingHorizontal: 16, paddingVertical: 8 },
  icebreakerBtn: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, alignSelf: "flex-start" },
  icebreakerText: { fontSize: 13 },
  messages: { paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  msgRow: { flexDirection: "row", justifyContent: "flex-start" },
  msgRowMe: { justifyContent: "flex-end" },
  msgBlock: { maxWidth: "75%", borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 },
  msgText: { fontSize: 15, lineHeight: 22 },
  emptyChat: { padding: 32, alignItems: "center" },
  emptyChatText: { fontSize: 15, textAlign: "center", lineHeight: 22 },
  inputArea: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 12, paddingTop: 8, gap: 8, borderTopWidth: 1 },
  micBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, maxHeight: 100 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});
