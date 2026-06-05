import { View, Text } from "react-native";
import { colors, typography, radii, spacing } from "../constants/tokens";

type BadgeVariant = "general" | "urgent" | "group" | "success" | "warning" | "error" | "info";

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyle: Record<BadgeVariant, { bg: string; text: string }> = {
  general: { bg: colors.status.infoLight, text: colors.status.info },
  urgent: { bg: colors.status.errorLight, text: colors.status.error },
  group: { bg: colors.status.successLight, text: colors.status.success },
  success: { bg: colors.status.successLight, text: colors.status.success },
  warning: { bg: colors.status.warningLight, text: colors.status.warning },
  error: { bg: colors.status.errorLight, text: colors.status.error },
  info: { bg: colors.status.infoLight, text: colors.status.info },
};

export function Badge({ label, variant = "general" }: BadgeProps) {
  const v = variantStyle[variant];

  return (
    <View
      style={{
        backgroundColor: v.bg,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radii.sm,
        borderCurve: "continuous",
      }}
    >
      <Text style={{ ...typography.small, color: v.text }}>{label}</Text>
    </View>
  );
}
