import { Pressable, Text, ActivityIndicator } from "react-native";
import { colors, typography, radii } from "../constants/tokens";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

const variantStyles: Record<
  ButtonVariant,
  { bg: string; bgPressed: string; text: string }
> = {
  primary: {
    bg: colors.primary,
    bgPressed: colors.primaryDark,
    text: colors.text.inverse,
  },
  secondary: {
    bg: colors.primaryLight,
    bgPressed: "#CCE8D9",
    text: colors.primary,
  },
  ghost: {
    bg: "transparent",
    bgPressed: colors.inputBg,
    text: colors.text.secondary,
  },
  danger: {
    bg: colors.status.errorLight,
    bgPressed: colors.status.errorBorder,
    text: colors.status.error,
  },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = true,
}: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => ({
        backgroundColor: pressed && !isDisabled ? v.bgPressed : v.bg,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: radii.button,
        alignItems: "center" as const,
        justifyContent: "center" as const,
        opacity: isDisabled ? 0.6 : 1,
        width: fullWidth ? "100%" : undefined,
        borderCurve: "continuous" as const,
      })}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <Text
          style={{
            ...typography.button,
            color: v.text,
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
