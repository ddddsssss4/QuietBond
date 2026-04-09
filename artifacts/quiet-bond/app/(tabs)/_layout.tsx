import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { Home, Compass, MessageSquare, User } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";

function TabIcon({
  icon,
  focused,
  badge,
}: {
  icon: React.ReactNode;
  focused: boolean;
  badge?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.tabIcon}>
      <View style={styles.iconWrap}>
        {icon}
        {badge && (
          <View style={[styles.badge, { backgroundColor: colors.accent, borderColor: colors.background }]} />
        )}
      </View>
      {focused && <View style={[styles.activeDot, { backgroundColor: colors.accent }]} />}
    </View>
  );
}

export default function TabLayout() {
  const colors = useColors();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.foreground,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          bottom: isWeb ? 28 : 24,
          left: 24,
          right: 24,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          height: 64,
          borderRadius: 32,
          overflow: "hidden",
        },
        tabBarItemStyle: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          height: 64,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={90}
              tint="dark"
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: 32,
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: "rgba(74,68,64,0.5)",
                },
              ]}
            />
          ) : (
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: `${colors.surface}CC`,
                  borderRadius: 32,
                  borderWidth: 1,
                  borderColor: "rgba(74,68,64,0.5)",
                },
              ]}
            />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<Home size={20} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<Compass size={20} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<MessageSquare size={20} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<User size={20} color={color} />} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    alignItems: "center",
    gap: 4,
  },
  iconWrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
