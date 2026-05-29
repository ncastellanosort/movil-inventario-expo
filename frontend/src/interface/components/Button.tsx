import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { radius } from "../../theme/spacing";

interface Props {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}

export default function Button({ title, onPress, variant = "primary", disabled }: Props) {
  return (
    <TouchableOpacity
      style={[styles.btn, styles[variant], disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.text, variant === "secondary" && styles.textSecondary, variant === "danger" && styles.textDanger]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, borderRadius: radius.md, alignItems: "center", marginVertical: 6 },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.danger },
  disabled: { opacity: 0.4 },
  text: { ...typography.subtitle, color: colors.textInverse },
  textSecondary: { color: colors.textPrimary },
  textDanger: { color: colors.danger },
});
