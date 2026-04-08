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
import { ChevronLeft, Send, Unlock } from "lucide-react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { apiGet, apiPost } from "@/lib/api";

interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

interface ChatData {
  chat: { id: string; user1Id: string; user2Id: string };
  messages: Message[];
  otherUser: { id: string; firstName: string | null } | null;
}

export default function RealChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { matchId, chatId: existingChatId } = useLocalSearchParams<{ matchId?: string; chatId?: string }>();
  const [chatId, setChatId] = useState<string | null>(existingChatId ?? null);
  const [myUserId, setMyUserId] = useState<string | null>(null);
  const [otherName, setOtherName] = useState("them");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const loadChat = useCallback(async () => {
    setLoading(true);
    let cId = existingChatId;

    if (!cId && matchId) {
      const unlockRes = await apiPost<{ chat: { id: string } }>("/real-chats/unlock", { matchId });
      if (unlockRes.data) cId = unlockRes.data.chat.id;
    }

    if (cId) {
      setChatId(cId);
      const res = await apiGet<ChatData>(`/real-chats/${cId}/messages`);
      if (res.data) {
        setMessages(res.data.messages);
        setOtherName(res.data.otherUser?.firstName ?? "them");
        const otherId = res.data.otherUser?.id ?? null;
        const uid = res.data.chat.user1Id === otherId ? res.data.chat.user2Id : res.data.chat.user1Id;
        setMyUserId(uid);
      }
    }
    setLoading(false);
  }, [matchId, existingChatId]);

  useEffect(() => { loadChat(); }, [loadChat]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !chatId || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const res = await apiPost<{ message: Message }>(`/real-chats/${chatId}/messages`, { content: text });
    if (res.data) setMessages((prev) => [...prev, res.data!.message]);
    setSending(false);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === myUserId;
    return (
      <View style={[styles.msgRow, isMe ? styles.msgRowRight : styles.msgRowLeft]}>
        <View style={[
          styles.bubble,
          isMe
            ? [styles.myBubble, { backgroundColor: colors.accent }]
            : [styles.theirBubble, { backgroundColor: colors.surface, borderColor: colors.border }],
        ]}>
          <Text style={[styles.bubbleText, { color: isMe ? colors.primaryForeground : colors.foreground, fontFamily: "Inter_400Regular" }]}>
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
            <Text style={{ fontSize: 18 }}>✨</Text>
          </View>
          <View>
            <Text style={[styles.headerName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
              {otherName}
            </Text>
            <View style={styles.unlockedBadge}>
              <Unlock size={10} color="#7A9E87" />
              <Text style={[styles.unlockedText, { fontFamily: "Inter_400Regular" }]}>Real chat unlocked</Text>
            </View>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Unlocking chat…
          </Text>
        </View>
      ) : (
        <>
          <View style={[styles.unlockBanner, { backgroundColor: `${colors.accent}12`, borderColor: `${colors.accent}33` }]}>
            <Text style={[styles.unlockBannerText, { color: colors.accent, fontFamily: "Inter_400Regular" }]}>
              ✨ You both expressed interest — this is the real {otherName}.
            </Text>
          </View>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={[styles.messageList, { paddingBottom: insets.bottom + 80 }]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                Say hi to {otherName}! This is the real conversation.
              </Text>
            }
          />
        </>
      )}

      <View style={[styles.inputBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === "web" ? 8 : 4) }]}>
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}
            value={input}
            onChangeText={setInput}
            placeholder={`Message ${otherName}…`}
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={1000}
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
  headerName: { fontSize: 16 },
  unlockedBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  unlockedText: { fontSize: 11, color: "#7A9E87" },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14 },
  unlockBanner: { marginHorizontal: 16, marginTop: 12, borderRadius: 12, borderWidth: 1, padding: 12 },
  unlockBannerText: { fontSize: 13, textAlign: "center", lineHeight: 20 },
  messageList: { paddingHorizontal: 16, paddingTop: 16, gap: 6 },
  msgRow: { flexDirection: "row", marginBottom: 4 },
  msgRowLeft: { justifyContent: "flex-start" },
  msgRowRight: { justifyContent: "flex-end" },
  bubble: { maxWidth: "78%", borderRadius: 18, padding: 12 },
  myBubble: { borderBottomRightRadius: 4 },
  theirBubble: { borderWidth: 1, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  emptyText: { textAlign: "center", fontSize: 14, marginTop: 40 },
  inputBar: { borderTopWidth: 1, paddingHorizontal: 16, paddingTop: 10 },
  inputRow: { flexDirection: "row", alignItems: "flex-end", borderRadius: 24, borderWidth: 1, paddingLeft: 16, paddingRight: 6, paddingVertical: 6, gap: 8 },
  input: { flex: 1, fontSize: 15, maxHeight: 100, paddingVertical: 6 },
  sendBtn: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
});
