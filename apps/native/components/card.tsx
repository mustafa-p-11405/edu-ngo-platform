import { View, type ViewProps } from "react-native";
import { colors, radii, shadows, spacing } from "../constants/tokens";

type CardVariant = "elevated" | "flat" | "outlined";

interface CardProps extends ViewProps {
  variant?: CardVariant;
  padding?: number;
}

const variantStyle: Record<CardVariant, object> = {
  elevated: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  flat: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderCurve: "continuous",
  },
  outlined: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
};

export function Card({
  variant = "elevated",
  padding = spacing.xl,
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <View style={[variantStyle[variant], { padding }, style]} {...rest}>
      {children}
    </View>
  );
}
