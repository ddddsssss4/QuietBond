import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface UserAvatarProps {
  name: string;
  size?: number;
  variant?: "accent" | "muted" | "ai";
}

export function UserAvatar({ name, size = 36, variant = "accent" }: UserAvatarProps) {
  const colors = useColors();
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  const fontSize = Math.round(size * 0.38);
  const borderRadius = size / 2;

  const bgColor =
    variant === "ai"
      ? `${colors.surfaceVariant}`
      : variant === "muted"
      ? colors.surface
      : `${colors.accent}22`;

  const borderColor =
    variant === "ai"
      ? colors.border
      : variant === "muted"
      ? colors.border
      : `${colors.accent}44`;

  const textColor =
    variant === "ai" ? colors.mutedForeground : colors.accent;

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: bgColor,
          borderColor,
        },
      ]}
    >
      <Text
        style={[
          styles.initial,
          {
            fontSize,
            color: textColor,
            fontFamily: "PlayfairDisplay_600SemiBold",
            lineHeight: size,
          },
        ]}
      >
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    textAlign: "center",
    includeFontPadding: false,
  },
});
