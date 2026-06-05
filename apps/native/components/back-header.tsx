import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { colors, typography } from "../constants/tokens";

export function BackHeader({ title }: { title?: string }) {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();

  const handleBack = () => {
    if (from) {
      router.replace(from as any);
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ backgroundColor: colors.background }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 12,
          backgroundColor: colors.background,
        }}
      >
        <Pressable
          onPress={handleBack}
          style={({ pressed }) => ({
            opacity: pressed ? 0.6 : 1,
            padding: 4,
            marginLeft: -4,
          })}
          hitSlop={12}
        >
          <ChevronLeft color="#181418" size={28} strokeWidth={2.5} />
        </Pressable>
        {title ? (
          <Text
            style={{
              ...typography.label,
              color: colors.text.primary,
              fontSize: 18,
              marginLeft: 8,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
