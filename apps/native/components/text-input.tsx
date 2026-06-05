import { View, Text, TextInput as RNTextInput, type TextInputProps } from "react-native";
import { colors, typography, radii, spacing } from "../constants/tokens";

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
}

export function FormInput({ label, error, style, ...rest }: FormInputProps) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text
        style={{
          ...typography.label,
          color: colors.text.secondary,
          marginLeft: spacing.xs,
        }}
      >
        {label}
      </Text>
      <RNTextInput
        placeholderTextColor={colors.text.tertiary}
        style={[
          {
            backgroundColor: colors.inputBg,
            paddingHorizontal: spacing.lg,
            paddingVertical: 14,
            borderRadius: radii.md,
            fontSize: 16,
            color: colors.text.primary,
            borderCurve: "continuous",
            fontFamily: "Inter_400Regular",
          },
          error
            ? { borderWidth: 1, borderColor: colors.status.error }
            : undefined,
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text
          style={{
            ...typography.caption,
            color: colors.status.error,
            marginLeft: spacing.xs,
          }}
          selectable
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
