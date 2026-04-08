import { Tabs } from "expo-router";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { Home, Compass, MessageSquare, User } from "lucide-react-native";
import { useColors } from "@/hooks/useColors";

function TabIcon({ icon, focused }: { icon: React.ReactNode; focused: boolean }) {
  return (
    <View style={styles.tabIcon}>
      {icon}
      {focused && <View style={styles.activeDot} />}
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
          left: "5%",
          right: "5%",
          width: "90%",
          marginHorizontal: "5%",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          height: 64,
          borderRadius: 32,
          overflow: "hidden",
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={80}
              tint="dark"
              style={[StyleSheet.absoluteFill, { borderRadius: 32, overflow: "hidden", borderWidth: 1, borderColor: "rgba(74,68,64,0.5)" }]}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: `${colors.surface}E6`, borderRadius: 32, borderWidth: 1, borderColor: "rgba(74,68,64,0.5)" }]} />
          ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<Home size={22} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<Compass size={22} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<MessageSquare size={22} color={color} />} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused} icon={<User size={22} color={color} />} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: "center", gap: 3 },
  activeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#A78A7F" },
});
