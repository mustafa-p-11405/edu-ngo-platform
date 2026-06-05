import { View, Text } from "react-native";
import { colors, typography, radii, spacing } from "../constants/tokens";

interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        padding: spacing.xxl,
        borderRadius: radii.lg,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
        borderStyle: "dashed",
        borderCurve: "continuous",
      }}
    >
      <Text style={{ ...typography.bodyMedium, color: colors.text.tertiary }}>
        {message}
      </Text>
    </View>
  );
}
