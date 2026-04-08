import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Send, Heart } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { apiGet, apiPost } from "@/lib/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface ConversationData {
  conversation: { id: string; status: string; ownerUserId: string };
  messages: Message[];
  owner: { id: string; firstName: string | null; agentId: string | null } | null;
}

export default function AiChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matchId, conversationId: existingConvoId } = useLocalSearchParams<{ matchId: string; conversationId?: string }>();
  const [convoId, setConvoId] = useState<string | null>(existingConvoId ?? null);
  const [ownerName, setOwnerName] = useState("their");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [interested, setInterested] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const loadOrCreate = useCallback(async () => {
    setLoading(true);
    if (existingConvoId) {
      const res = await apiGet<ConversationData>(`/ai-conversations/${existingConvoId}`);
      if (res.data) {
        setMessages(res.data.messages as Message[]);
        setOwnerName(res.data.owner?.firstName ?? "them");
        setConvoId(existingConvoId);
      }
    } else if (matchId) {
      const res = await apiPost<ConversationData>("/ai-conversations", { matchId });
      if (res.data) {
        setMessages(res.data.messages as Message[]);
        setOwnerName(res.data.owner?.firstName ?? "them");
        setConvoId(res.data.conversation.id);
      }
    }
    setLoading(false);
  }, [matchId, existingConvoId]);

  useEffect(() => { loadOrCreate(); }, [loadOrCreate]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !convoId || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const tempId = `temp-${Date.now()}`;
    const tempMsg: Message = { id: tempId, role: "user", content: text, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, tempMsg]);

    const res = await apiPost<{ userMessage: Message; assistantMessage: Message }>(
      `/ai-conversations/${convoId}/messages`,
      { content: text }
    );

    if (res.data) {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.data!.userMessage,
        res.data!.assistantMessage,
      ]);
    }
    setSending(false);
  };

  const expressInterest = async () => {
    if (!matchId || interested) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInterested(true);
    await apiPost(`/interactions/${matchId}/interest`, {});
  };

  const endConversation = async () => {
    if (!convoId) return;
    await apiPost(`/ai-conversations/${convoId}/end`, {});
    router.back();
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowRight : styles.msgRowLeft]}>
        {!isUser && (
          <View style={[styles.aiBubbleAvatar, { backgroundColor: `${colors.accent}22` }]}>
            <Text style={{ fontSize: 11, color: colors.accent }}>AI</Text>
          </View>
        )}
        <View style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.accent }]
            : [styles.aiBubble, { backgroundColor: colors.surface, borderColor: colors.border }],
        ]}>
          <Text style={[styles.bubbleText, { color: isUser ? colors.primaryForeground : colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={topPad + 60}
    >
      <View style={[styles.header, { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={colors.mutedForeground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, { backgroundColor: `${colors.accent}22` }]}>
            <Text style={{ fontSize: 16 }}>🤖</Text>
          </View>
          <View>
            <Text style={[styles.headerName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              {ownerName}'s AI Clone
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              AI-powered · not {ownerName} directly
            </Text>
          </View>
        </View>
        <Pressable
          style={({ pressed }) => [styles.interestBtn, { borderColor: interested ? colors.accent : colors.border, opacity: pressed ? 0.7 : 1 }]}
          onPress={expressInterest}
        >
          <Heart size={16} color={interested ? colors.accent : colors.mutedForeground} fill={interested ? colors.accent : "none"} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Starting conversation…
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={[styles.messageList, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View style={[styles.inputBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === "web" ? 8 : 4) }]}>
        {!interested && (
          <Pressable
            style={({ pressed }) => [styles.likeBtn, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            onPress={expressInterest}
          >
            <Heart size={14} color={colors.mutedForeground} />
            <Text style={[styles.likeBtnText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>I'm interested</Text>
          </Pressable>
        )}
        {interested && (
          <View style={[styles.interestedBadge, { backgroundColor: `${colors.accent}22` }]}>
            <Heart size={14} color={colors.accent} fill={colors.accent} />
            <Text style={[styles.likeBtnText, { color: colors.accent, fontFamily: "Inter_500Medium" }]}>Interest sent!</Text>
          </View>
        )}
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            value={input}
            onChangeText={setInput}
            placeholder={`Ask ${ownerName}'s AI clone…`}
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={500}
            onSubmitEditing={sendMessage}
          />
          <Pressable
            style={({ pressed }) => [styles.sendBtn, { backgroundColor: input.trim() ? colors.accent : colors.surfaceVariant, opacity: pressed ? 0.8 : 1 }]}
            onPress={sendMessage}
            disabled={!input.trim() || sending}
          >
            {sending ? <ActivityIndicator size="small" color={colors.primaryForeground} /> : <Send size={16} color={colors.primaryForeground} />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, gap: 12 },
  headerCenter: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  headerName: { fontSize: 15 },
  headerSub: { fontSize: 11 },
  interestBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14 },
  messageList: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  msgRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 4 },
  msgRowLeft: { justifyContent: "flex-start" },
  msgRowRight: { justifyContent: "flex-end" },
  aiBubbleAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  bubble: { maxWidth: "78%", borderRadius: 18, padding: 12 },
  userBubble: { borderBottomRightRadius: 4 },
  aiBubble: { borderWidth: 1, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  inputBar: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  likeBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  interestedBadge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  likeBtnText: { fontSize: 13 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", borderRadius: 24, borderWidth: 1, paddingLeft: 16, paddingRight: 6, paddingVertical: 6, gap: 8 },
  input: { flex: 1, fontSize: 15, maxHeight: 100, paddingVertical: 6 },
  sendBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
