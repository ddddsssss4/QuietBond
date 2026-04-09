import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { ArrowLeft, MessageSquare, Sparkles } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import { apiGet } from "@/lib/api";
import { UserAvatar } from "@/components/UserAvatar";

interface PersonalityData {
  quizAnswers?: {
    lifestyle?: string;
    hobbies?: string;
    values?: string[];
    partnerTraits?: string[];
  };
}

interface MutualMatch {
  id: string;
  matchedUserId: string;
  compatibilityScore: number;
  status: string;
  matchedUser: {
    id: string;
    firstName: string | null;
    photos: string[] | null;
    bio: string | null;
    age: number | null;
    personalityData: PersonalityData | null;
    agentId: string | null;
  } | null;
}

function parsePersonality(pd: PersonalityData | null) {
  const qa = pd?.quizAnswers ?? {};
  return {
    lifestyle: qa.lifestyle ?? null,
    hobbies: qa.hobbies ?? null,
    values: Array.isArray(qa.values) ? qa.values : [],
    partnerTraits: Array.isArray(qa.partnerTraits) ? qa.partnerTraits : [],
  };
}

function PhotoGallery({ photos }: { photos: string[] }) {
  const [selected, setSelected] = useState(0);
  const colors = useColors();

  if (photos.length === 0) {
    return (
      <View style={[galleryStyles.empty, { backgroundColor: colors.surfaceVariant }]}>
        <Text style={[galleryStyles.emptyText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          No photos added yet
        </Text>
      </View>
    );
  }

  return (
    <View style={galleryStyles.wrap}>
      <Image
        source={{ uri: photos[selected] }}
        style={galleryStyles.main}
        resizeMode="cover"
      />
      {photos.length > 1 && (
        <View style={galleryStyles.thumbRow}>
          {photos.map((p, i) => (
            <Pressable key={i} onPress={() => setSelected(i)}>
              <Image
                source={{ uri: p }}
                style={[
                  galleryStyles.thumb,
                  i === selected && { borderWidth: 2, borderColor: "#A78A7F" },
                ]}
                resizeMode="cover"
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const galleryStyles = StyleSheet.create({
  wrap: { gap: 8 },
  empty: { height: 200, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  emptyText: { fontSize: 13 },
  main: { width: "100%", height: 300, borderRadius: 16 },
  thumbRow: { flexDirection: "row", gap: 8 },
  thumb: { width: 64, height: 64, borderRadius: 10 },
});

function ProfileDetail({ match, onBack }: { match: MutualMatch; onBack: () => void }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const person = match.matchedUser;
  const name = person?.firstName ?? "Unknown";
  const age = person?.age ? `, ${person.age}` : "";
  const photos = person?.photos ?? [];
  const bio = person?.bio ?? null;
  const p = parsePersonality(person?.personalityData ?? null);

  const chips: Array<{ label: string; accent: boolean }> = [
    ...(p.lifestyle ? [{ label: p.lifestyle, accent: false }] : []),
    ...p.values.map((v) => ({ label: v, accent: true })),
    ...p.partnerTraits.slice(0, 3).map((t) => ({ label: t, accent: false })),
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.detailContent, { paddingTop: topPad + 12, paddingBottom: insets.bottom + 120 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.detailHeader}>
        <Pressable onPress={onBack} hitSlop={12}>
          <ArrowLeft size={22} color={colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.detailTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
          Their Profile
        </Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Identity */}
      <View style={styles.identity}>
        {photos.length > 0 ? (
          <Image source={{ uri: photos[0] }} style={styles.bigAvatar} resizeMode="cover" />
        ) : (
          <UserAvatar name={name} size={100} />
        )}
        <Text style={[styles.nameAge, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
          {name}{age}
        </Text>
        <View style={[styles.matchBadge, { backgroundColor: `${colors.accent}22` }]}>
          <Sparkles size={10} color={colors.accent} />
          <Text style={[styles.matchScore, { color: colors.accent, fontFamily: "Inter_600SemiBold" }]}>
            {match.compatibilityScore}% Match
          </Text>
        </View>
      </View>

      {/* Photos gallery */}
      {photos.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            PHOTOS
          </Text>
          <PhotoGallery photos={photos} />
        </View>
      )}

      {/* Bio */}
      {bio && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            ABOUT
          </Text>
          <Text style={[styles.bioText, { color: colors.foreground, fontFamily: "Inter_400Regular" }]}>
            {bio}
          </Text>
        </View>
      )}

      {/* Personality & Values */}
      {chips.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: `${colors.border}4D` }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
            PERSONALITY & VALUES
          </Text>
          <View style={styles.chips}>
            {chips.map(({ label, accent }, i) => (
              <View
                key={i}
                style={[
                  styles.chip,
                  accent
                    ? { backgroundColor: colors.background, borderWidth: 1, borderColor: `${colors.accent}4D` }
                    : { backgroundColor: colors.surfaceVariant },
                ]}
              >
                <Text style={[styles.chipText, { color: accent ? colors.accent : colors.foreground, fontFamily: "Inter_400Regular" }]}>
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Go to real chat */}
      <Pressable
        style={({ pressed }) => [
          styles.chatBtn,
          { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={() => router.push({ pathname: "/real-chat", params: { matchId: match.id } })}
      >
        <MessageSquare size={16} color="#F7F5F2" />
        <Text style={[styles.chatBtnText, { fontFamily: "Inter_500Medium" }]}>
          Open Real Chat
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function MatchCard({ match, onPress }: { match: MutualMatch; onPress: () => void }) {
  const colors = useColors();
  const name = match.matchedUser?.firstName ?? "Unknown";
  const photos = match.matchedUser?.photos ?? [];
  const age = match.matchedUser?.age ? `, ${match.matchedUser.age}` : "";
  const p = parsePersonality(match.matchedUser?.personalityData ?? null);
  const tagline = p.hobbies ?? p.lifestyle ?? null;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.matchCard,
        { backgroundColor: colors.surface, borderColor: `${colors.border}55`, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={styles.matchCardInner}>
        {photos.length > 0 ? (
          <Image source={{ uri: photos[0] }} style={styles.cardAvatar} resizeMode="cover" />
        ) : (
          <UserAvatar name={name} size={56} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardName, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            {name}{age}
          </Text>
          {tagline ? (
            <Text style={[styles.cardTagline, { color: colors.accent, fontFamily: "Inter_400Regular" }]} numberOfLines={1}>
              {tagline}
            </Text>
          ) : null}
          <View style={[styles.scoreRow]}>
            <Sparkles size={10} color={colors.mutedForeground} />
            <Text style={[styles.cardScore, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {match.compatibilityScore}% compatible
            </Text>
          </View>
        </View>
        <View style={[styles.viewBtn, { backgroundColor: colors.surfaceVariant }]}>
          <Text style={[styles.viewBtnText, { color: colors.foreground, fontFamily: "Inter_500Medium" }]}>
            View
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [matches, setMatches] = useState<MutualMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<MutualMatch | null>(null);

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const loadData = useCallback(async () => {
    const res = await apiGet<{ matches: MutualMatch[] }>("/profile/mutual-matches");
    if (res.data?.matches) setMatches(res.data.matches);
  }, []);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (selected) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ProfileDetail match={selected} onBack={() => setSelected(null)} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
          Mutual Matches
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
          People you've both connected with
        </Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      ) : matches.length === 0 ? (
        <View style={styles.centered}>
          <Sparkles size={40} color={`${colors.accent}55`} />
          <Text style={[styles.emptyTitle, { color: colors.foreground, fontFamily: "PlayfairDisplay_600SemiBold" }]}>
            No mutual matches yet
          </Text>
          <Text style={[styles.emptyBody, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            When both of you express interest after talking to each other's AI clone, they'll appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={(m) => m.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 120 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
          renderItem={({ item }) => (
            <MatchCard match={item} onPress={() => setSelected(item)} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 16 },
  title: { fontSize: 28, fontStyle: "italic", marginBottom: 4 },
  subtitle: { fontSize: 13 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 22, textAlign: "center" },
  emptyBody: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  list: { paddingHorizontal: 20, paddingTop: 8, gap: 12 },

  matchCard: { borderRadius: 20, borderWidth: 1, padding: 16 },
  matchCardInner: { flexDirection: "row", alignItems: "center", gap: 14 },
  cardAvatar: { width: 56, height: 56, borderRadius: 28 },
  cardName: { fontSize: 17, lineHeight: 22 },
  cardTagline: { fontSize: 12, marginTop: 2 },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  cardScore: { fontSize: 11 },
  viewBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
  viewBtnText: { fontSize: 13 },

  detailContent: { paddingHorizontal: 24, gap: 16 },
  detailHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  detailTitle: { fontSize: 18 },
  identity: { alignItems: "center", gap: 8, paddingVertical: 8 },
  bigAvatar: { width: 100, height: 100, borderRadius: 50 },
  nameAge: { fontSize: 28, lineHeight: 34 },
  matchBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  matchScore: { fontSize: 12 },

  card: { borderRadius: 20, borderWidth: 1, padding: 20, gap: 12 },
  sectionLabel: { fontSize: 10, letterSpacing: 1.2 },
  bioText: { fontSize: 14, lineHeight: 22 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  chipText: { fontSize: 12 },

  chatBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 52, borderRadius: 18 },
  chatBtnText: { fontSize: 15, color: "#F7F5F2" },
});
