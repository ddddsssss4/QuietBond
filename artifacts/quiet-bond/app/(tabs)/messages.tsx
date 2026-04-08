import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { MessageSquare } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { apiGet } from "@/lib/api";
import { timeAgo } from "@/contexts/AppContext";

interface ChatItem {
  id: string;
  user1Id: string;
  user2Id: string;
  matchId: string | null;
  otherUser: { id: string; firstName: string | null } | null;
  lastMessage: { content: string; createdAt: string; senderId: string } | null;
}

export default function MessagesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadChats = useCallback(async () => {
    const res = await apiGet<{ chats: ChatItem[] }>("/real-chats");
    if (res.data?.chats) setChats(res.data.chats);
  }, []);

  useEffect(() => { loadChats().finally(() => setLoading(false)); }, [loadChats]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadChats();
    setRefreshing(false);
  };

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 8);
  const bottomPad = insets.bottom + (Platform.OS === "web" ? 34 : 100);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>Messages</Text>
      </View>

      {loading ? (
        <View style={styles.centered}><ActivityIndicator color={colors.accent} /></View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: bottomPad }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
          showsVerticalScrollIndicator={false}
        >
          {chats.length === 0 ? (
            <View style={[styles.emptyContainer]}>
              <View style={[styles.emptyIcon, { backgroundColor: `${colors.accent}18` }]}>
                <MessageSquare size={32} color={colors.accent} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
                No real chats yet
              </Text>
              <Text style={[styles.emptyBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                When both of you express interest after talking to each other's AI clones, real chat unlocks here.
              </Text>
            </View>
          ) : (
            <View style={styles.chatList}>
              {chats.map((chat) => (
                <Pressable
                  key={chat.id}
                  style={({ pressed }) => [
                    styles.chatRow,
                    { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: "/real-chat", params: { chatId: chat.id } });
                  }}
                >
                  <View style={[styles.chatAvatar, { backgroundColor: `${colors.accent}22` }]}>
                    <Text style={{ fontSize: 18 }}>✨</Text>
                  </View>
                  <View style={styles.chatInfo}>
                    <Text style={[styles.chatName, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
                      {chat.otherUser?.firstName ?? "Match"}
                    </Text>
                    <Text style={[styles.chatLast, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
                      {chat.lastMessage?.content ?? "Chat unlocked — say hi!"}
                    </Text>
                  </View>
                  {chat.lastMessage && (
                    <Text style={[styles.chatTime, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                      {timeAgo(chat.lastMessage.createdAt)}
                    </Text>
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 12 },
  title: { fontSize: 28 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyContainer: { alignItems: "center", paddingHorizontal: 40, paddingTop: 80, gap: 16 },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  emptyTitle: { fontSize: 22, textAlign: "center" },
  emptyBody: { fontSize: 15, textAlign: "center", lineHeight: 24 },
  chatList: { paddingHorizontal: 20, paddingTop: 8, gap: 10 },
  chatRow: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 20, borderWidth: 1 },
  chatAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  chatInfo: { flex: 1 },
  chatName: { fontSize: 15, marginBottom: 2 },
  chatLast: { fontSize: 13 },
  chatTime: { fontSize: 12 },
});
