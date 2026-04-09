import { Tabs, useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { Home, Compass, MessageSquare, User } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS = [
  { name: "index",    Icon: Home,          label: "Home" },
  { name: "explore",  Icon: Compass,       label: "Explore" },
  { name: "messages", Icon: MessageSquare, label: "Messages" },
  { name: "profile",  Icon: User,          label: "Profile" },
] as const;

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";
  const bottom = (isWeb ? 28 : Math.max(insets.bottom, 16)) ;

  return (
    <View style={[styles.barOuter, { bottom }]} pointerEvents="box-none">
      <View style={styles.barInner}>
        {/* Background */}
        {isIOS ? (
          <BlurView
            intensity={90}
            tint="dark"
            style={[StyleSheet.absoluteFill, styles.bgBlur]}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.bgSolid, { backgroundColor: `${colors.surface}CC` }]} />
        )}

        {/* Tabs */}
        {TABS.map((tab, index) => {
          const isFocused = state.index === index;
          const color = isFocused ? colors.foreground : colors.mutedForeground;
          const { Icon } = tab;

          return (
            <Pressable
              key={tab.name}
              style={styles.tabBtn}
              onPress={() => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: state.routes[index]?.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(tab.name);
                }
              }}
              accessibilityLabel={tab.label}
            >
              {/* Icon + dot stacked, both centered */}
              <View style={styles.iconStack}>
                <Icon size={20} color={color} />
                <View style={[styles.dot, { backgroundColor: isFocused ? colors.accent : "transparent" }]} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barOuter: {
    position: "absolute",
    left: 24,
    right: 24,
    alignItems: "center",
  },
  barInner: {
    width: "100%",
    height: 64,
    borderRadius: 32,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(74,68,64,0.5)",
  },
  bgBlur: {
    borderRadius: 32,
    overflow: "hidden",
  },
  bgSolid: {
    borderRadius: 32,
  },
  tabBtn: {
    flex: 1,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  iconStack: {
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
